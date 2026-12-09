import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ActionList,
  Badge,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Icon,
  Image,
  InlineGrid,
  InlineStack,
  Navigation,
  Page,
  Popover,
  Select,
  Text,
  Toast,
  useBreakpoints,
} from '@shopify/polaris';
import {
  ButtonIcon,
  CartAbandonedIcon,
  CartIcon,
  CashDollarIcon,
  CheckboxIcon,
  DeliveryIcon,
  DiscountIcon,
  GiftCardIcon,
  InfoIcon,
  LayoutBlockIcon,
  LayoutHeaderIcon,
  ListBulletedIcon,
  MegaphoneIcon,
  MenuIcon,
  PaintBrushFlatIcon,
  RewardIcon,
  SortIcon,
  TextInRowsIcon,
} from '@shopify/polaris-icons';
import { renderAdmin } from '../../shared/admin/AdminShell.jsx';
import { AdminTopBar, SaveBar } from '../../shared/custom/SaveBar.jsx';
import { useMediaQuery } from '../../shared/custom/useMediaQuery.js';
import { useFeatureSettings } from '../../shared/usePersistentState.js';
import appIcon from '../../shared/admin/candy-rack-icon.png';
import {
  ACTIONS_VARIANTS,
  ACTIONS_VARIANT_DEFAULT,
  ACTIONS_VARIANT_KEY,
  PREVIEW_CONTROL_DEFAULT,
  PREVIEW_CONTROL_KEY,
  PREVIEW_CONTROL_VARIANTS,
  SHIPPING_SETTINGS_DEFAULT,
  SHIPPING_SETTINGS_KEY,
  SHIPPING_SETTINGS_VARIANTS,
  CURRENCY,
  DEFAULT_SETTINGS,
  TOTAL_VARIABLE,
  cartTotals,
  withDefaultTexts,
} from '../settings.js';
import {
  ACCENT_BORDER_KEY,
  DeliveryStep,
  POINT_LAYOUT_KEY,
  RADIO_KEY,
  SELECTED_BORDER_KEY,
  SUBTOTAL_MODE_KEY,
  VARIANT_KEY,
} from '../DeliveryStep.jsx';
import { DeliveryCard } from './DeliveryCard.jsx';
import { DesignCard } from './DesignCard.jsx';
import { TotalCard } from './TotalCard.jsx';
import { CheckoutButtonsCard } from './CheckoutButtonsCard.jsx';
import { usePersistentState } from '../../shared/usePersistentState.js';
import { CheckoutButtons } from '../CheckoutButtons.jsx';
import { designStyle } from '../design.js';
import { PREVIEW_DISCOUNT_CODE, SlideCart, formatMoney, priceCart } from '../../shared/storefront/SlideCart.jsx';
import nikeZoomFly from '../../shared/storefront/images/nike-zoom-fly.png';

// Page layout from Figma "4.0 Responsive Layout" (same as the rewards bar prototype):
//   1280+      three columns: SC navigation card | settings card | preview
//   1040–1279  two columns: settings card | preview, SC navigation moves into the Menu button
//   0–1039     one column, the admin navigation disappears below 768 (Polaris Frame does that)
const WIDE_LAYOUT_QUERY = '(min-width: 1280px)';
const WIDE_COLUMNS = '240px minmax(0, 1fr) 390px';
const TWO_COLUMNS = 'minmax(0, 1fr) 390px';
const APP_MAX_WIDTH = '1404px';

// Sample data of the preview (Figma 37.1): a US address with two methods, the pickup point is picked
// without the pickup point app.
const PREVIEW_COUNTRIES = ['United States'];
const PREVIEW_POSTAL_CODE = '12345';
// Names and prices only: descriptions come from the merchant's shipping settings and not every method has one.
const PREVIEW_METHODS = [
  { id: 'pickup', title: 'Pickup points', price: 2.99, pickupPoints: true },
  { id: 'home', title: 'Home delivery', price: 4.99 },
];
const PREVIEW_PICKUP_POINT = { name: 'Main Street Pickup Point', address: '125 Main Street, Springfield 12345' };

// Status dot after a navigation item: green = the feature is on, grey = off (Figma).
function StatusDot({ on }) {
  return <Box background={on ? 'bg-fill-success' : 'bg-fill-disabled'} borderRadius="100" width="8px" minHeight="8px" />;
}

// Slide cart sections (Figma "SC navigation"). Only Design, Total, Checkout buttons and Delivery have a page in this
// prototype – the others do nothing. `page` is the open one, `onOpen(page)` opens another.
function navigationSections(deliveryOn, page, onOpen) {
  const item = (content, icon, { on, badge, opens } = {}) => ({
    content,
    prefix: <Icon source={icon} />,
    suffix:
      on === undefined ? undefined : (
        <InlineStack gap="200" blockAlign="center" wrap={false}>
          {badge}
          <Box padding="150">
            <StatusDot on={on} />
          </Box>
        </InlineStack>
      ),
    active: opens !== undefined && opens === page,
    onAction: opens === undefined ? undefined : () => onOpen(opens),
  });
  return [
    {
      title: 'General',
      items: [
        item('Design', PaintBrushFlatIcon, { opens: 'design' }),
        item('Layout', SortIcon),
        item('Empty cart', CartAbandonedIcon),
      ],
    },
    {
      title: 'Essentials',
      items: [
        item('Top bar', LayoutHeaderIcon),
        item('Cart items', CartIcon),
        item('Discounts', DiscountIcon, { on: true }),
        item('Totals', CashDollarIcon, { opens: 'total' }),
        item('Checkout buttons', ButtonIcon, { opens: 'checkoutButtons' }),
      ],
    },
    {
      title: 'Offers',
      items: [
        item('Line item', ListBulletedIcon, { on: false }),
        item('Free gift', GiftCardIcon, { on: false }),
        item('Cart block', TextInRowsIcon, { on: false }),
      ],
    },
    {
      title: 'Features',
      items: [
        item('Announcement bar', MegaphoneIcon, { on: false }),
        item('Rewards bar', RewardIcon, { on: false }),
        item('Custom text', InfoIcon, { on: true }),
        item('Terms and conditions', CheckboxIcon, { on: false }),
        item('Delivery', DeliveryIcon, { on: deliveryOn, opens: 'delivery', badge: <Badge tone="info">New</Badge> }),
        item('Custom block (body)', LayoutBlockIcon, { on: false }),
        item('Custom block (footer)', LayoutBlockIcon, { on: false }),
      ],
    },
  ];
}

// The slide cart sections, as close to production as Polaris allows: each group its own list, so there are
// no dividers between them (one ActionList with several sections draws them); the group name 12px medium
// grey, 20px from the card's edge and 18px from its top (with the card's 6px); items start 12px from the edge.
// Production items are taller (36px) with a medium label – ActionList can't do that, kept as is.
function SlideCartNavigation({ deliveryOn, page, onOpen }) {
  return (
    <BlockStack gap="100">
      {navigationSections(deliveryOn, page, onOpen).map(({ title, items }) => (
        <div key={title}>
          <Box paddingInlineStart="500" paddingInlineEnd="300" paddingBlockStart="300">
            <Text as="h3" variant="bodySm" fontWeight="medium" tone="subdued">
              {title}
            </Text>
          </Box>
          <Box paddingInline="150">
            <ActionList items={items} />
          </Box>
        </div>
      ))}
    </BlockStack>
  );
}

// APP BRIDGE: title bar – the app name row the Shopify admin shows above the app.
function AppHeader() {
  return (
    <Box
      background="bg"
      borderBlockEndWidth="025"
      borderColor="border-secondary"
      paddingInline={{ xs: '400', md: '300' }}
      paddingBlock={{ xs: '400', md: '300' }}
    >
      <InlineStack gap="200" blockAlign="center">
        <Box borderRadius="150" overflowX="hidden" overflowY="hidden">
          <InlineStack>
            <Image source={appIcon} alt="" width={20} height={20} />
          </InlineStack>
        </Box>
        <Text as="span" variant="bodyLg">
          Candy Rack
        </Text>
      </InlineStack>
    </Box>
  );
}

// Slide cart sections below 1280 px – same content as the navigation card, in a popover.
function SectionsMenu({ deliveryOn, page, onOpen }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover
      active={open}
      onClose={() => setOpen(false)}
      preferredAlignment="left"
      activator={
        <Button icon={MenuIcon} disclosure onClick={() => setOpen((current) => !current)}>
          Menu
        </Button>
      }
    >
      <Box minWidth="240px" paddingBlock="150">
        <SlideCartNavigation
          deliveryOn={deliveryOn}
          page={page}
          onOpen={(next) => {
            onOpen(next);
            setOpen(false);
          }}
        />
      </Box>
    </Popover>
  );
}

// CUSTOM: keeps the preview in view while the settings scroll – 16px under the admin top bar
// (same as the rewards bar prototype; Polaris Box offsets only take space tokens).
const PREVIEW_STICKY_STYLE = {
  position: 'sticky',
  top: 'calc(var(--pg-top-bar-height) + var(--p-space-400))',
};

// The preview card; with a header (the Cart / Delivery switch), the header sits on a grey box that shows from
// behind the card's top (like "Select different shipping method" under a chosen method on the storefront).
// The grey is the one of a Badge without a tone (e.g. "Off").
function PreviewFrame({ header, children }) {
  const card = <Card padding="0">{children}</Card>;
  if (!header) return card;
  return (
    <Box background="bg-fill-transparent-secondary" borderRadius="300">
      {header}
      {card}
    </Box>
  );
}

// Interactive preview of the Delivery step with the edited settings (before they're saved) – the same
// component the storefront shows. Starts in Figma state 1.3.1; edits to the settings keep its state.
// Back, Change, close and "Checkout" after a valid choice do nothing.
// discounts – { codes, onChange }: the applied discount codes, shared with the cart preview.
function DeliveryPreview({ settings, header, discounts }) {
  const { lgUp } = useBreakpoints();
  const [postalCode, setPostalCode] = useState(PREVIEW_POSTAL_CODE);
  const [selectedId, setSelectedId] = useState(null);
  const [errors, setErrors] = useState({});
  const [errorKey, setErrorKey] = useState(undefined);
  // TEMPORARY: the variant, radio button look and layout picked in the storefront prototype settings.
  const [variant] = usePersistentState(VARIANT_KEY, 2);
  const [radio] = usePersistentState(RADIO_KEY, 'check');
  const [pointLayout] = usePersistentState(POINT_LAYOUT_KEY, 'inline');
  const [selectedBorder] = usePersistentState(SELECTED_BORDER_KEY, '1');
  const [accentBorder] = usePersistentState(ACCENT_BORDER_KEY, '100');
  const [subtotalMode] = usePersistentState(SUBTOTAL_MODE_KEY, 'rows');

  const changePostalCode = (value) => {
    setPostalCode(value);
    if (value.trim() !== '') {
      setErrors((current) => ({ ...current, postalCode: false }));
    } else {
      setSelectedId(null);
      setErrors((current) => ({ ...current, method: false }));
    }
  };

  // A preview, not the storefront: any postal code shows the methods – from the first digit until it's deleted –
  // so the merchant can see every state and text quickly.
  const hasPostalCode = postalCode.trim() !== '';

  const continueToCheckout = () => {
    const found = { postalCode: !hasPostalCode, method: hasPostalCode && !selectedId };
    if (!found.postalCode && !found.method) return;
    setErrors(found);
    setErrorKey((key) => (key ?? 0) + 1);
  };

  return (
    <div style={lgUp ? PREVIEW_STICKY_STYLE : undefined}>
      <PreviewFrame header={header}>
        {/* The Design settings on the slide cart (corner radius, colors, footer). */}
        <div style={designStyle(settings)}>
          <DeliveryStep
            settings={settings}
            currency={CURRENCY}
            pricing={priceCart(PREVIEW_CART, discounts.codes)}
            subtotalMode={subtotalMode}
            discounts={discounts}
            countries={PREVIEW_COUNTRIES}
            country={PREVIEW_COUNTRIES[0]}
            postalCode={postalCode}
            methodsState={hasPostalCode ? 'shown' : 'none'}
            methods={PREVIEW_METHODS}
            selectedId={selectedId}
            pickupPoint={selectedId === 'pickup' ? PREVIEW_PICKUP_POINT : null}
            errors={errors}
            errorKey={errorKey}
            variant={variant}
            radio={radio}
            pointLayout={pointLayout}
            selectedBorder={selectedBorder}
            accentBorder={accentBorder}
            onPostalCodeChange={changePostalCode}
            onSelectMethod={(id) => {
              setSelectedId(id);
              setErrors((current) => ({ ...current, method: false }));
            }}
            onContinue={continueToCheckout}
          />
        </div>
      </PreviewFrame>
    </div>
  );
}

// Preview of the cart step for the Checkout buttons page: the buttons with the edited settings (the same
// component the storefront shows). The buttons do nothing here.
const PREVIEW_CART = [
  { id: 'zoom-fly', title: 'Nike Zoom Fly 5 Premium', variant: '44 / White', price: 100, quantity: 1, image: nikeZoomFly },
];

// discounts – { codes, onChange }: the applied discount codes, shared with the Delivery step preview.
function CartPreview({ settings, header, discounts }) {
  const { lgUp } = useBreakpoints();
  const total = priceCart(PREVIEW_CART, discounts.codes).total;
  return (
    <div style={lgUp ? PREVIEW_STICKY_STYLE : undefined}>
      <PreviewFrame header={header}>
        <div style={designStyle(settings)}>
          <SlideCart
            items={PREVIEW_CART}
            currency={CURRENCY}
            totalLabel={settings.totalTitle}
            showDiscount
            totals={cartTotals(settings)}
            discounts={discounts}
            note={settings.enabled ? 'Shipping is calculated in the next step' : undefined}
            actions={
              <CheckoutButtons
                settings={settings}
                label={settings.cartButtonLabel.replaceAll(TOTAL_VARIABLE, formatMoney(total, CURRENCY))}
              />
            }
          />
        </div>
      </PreviewFrame>
    </div>
  );
}

function SlideCartSettings() {
  // The open slide cart section: 'delivery', 'total', 'checkoutButtons' or 'design' (the others have no page here).
  const [page, setPage] = useState('delivery');
  // The admin navigation's slot for the prototype settings (rendered by the Frame, outside this component).
  const [prototypeSlot, setPrototypeSlot] = useState(null);
  useEffect(() => setPrototypeSlot(document.getElementById(PROTOTYPE_SLOT_ID)), []);
  const isWide = useMediaQuery(WIDE_LAYOUT_QUERY);
  // `saved` lives in the browser (survives reloads, shared with the storefront part), `settings` is the edited copy.
  const [saved, save, reset] = useFeatureSettings(DEFAULT_SETTINGS);
  const [settings, setSettings] = useState(saved);
  const isDirty = JSON.stringify(settings) !== JSON.stringify(saved);
  const [toast, setToast] = useState(null);
  // TEMPORARY: Checkout buttons variant (settings.js), picked in the admin navigation.
  const [actionsVariant] = usePersistentState(ACTIONS_VARIANT_KEY, ACTIONS_VARIANT_DEFAULT);
  const preview = withDefaultTexts(settings, actionsVariant);
  // "Separate buttons" with Delivery on: Checkout buttons previews both steps – picked above the preview, or by
  // focusing a label field (the step that shows that button).
  // TEMPORARY: Totals variant "In Totals" (settings.js): Totals previews both steps too – the Delivery step
  // for the Shipping block, picked above the preview or by focusing a field.
  const [shippingSettings] = usePersistentState(SHIPPING_SETTINGS_KEY, SHIPPING_SETTINGS_DEFAULT);
  const twoSteps =
    (page === 'checkoutButtons' && settings.enabled && actionsVariant === 'separate') ||
    (page === 'total' && settings.enabled && shippingSettings === 'total');
  const [previewStep, setPreviewStep] = useState('cart');
  // The previews' Discount section, as in production: no code can be applied (Apply shows the error), only
  // Totals' "Show order discount in preview" (not a setting) adds the fixed ORDER10 order discount.
  const [previewDiscount, setPreviewDiscount] = useState(false);
  const previewDiscounts = { codes: previewDiscount ? [PREVIEW_DISCOUNT_CODE] : [], onChange: () => {}, preview: true };
  const stepSwitch = twoSteps && (
    <Box padding="200">
      <InlineStack align="center">
        <ButtonGroup variant="segmented">
          <Button pressed={previewStep === 'cart'} onClick={() => setPreviewStep('cart')}>
            Cart
          </Button>
          <Button pressed={previewStep === 'delivery'} onClick={() => setPreviewStep('delivery')}>
            Delivery
          </Button>
        </ButtonGroup>
      </InlineStack>
    </Box>
  );

  const saveSettings = () => {
    save(settings);
    setToast('Settings saved');
  };

  // Restoring defaults saves them right away, so the save bar doesn't show up.
  const restoreDefaults = () => {
    reset();
    setSettings(DEFAULT_SETTINGS);
    setToast('Default settings restored');
  };

  return (
    <>
      {prototypeSlot &&
        (page === 'checkoutButtons' || page === 'delivery' || page === 'total') &&
        createPortal(<PrototypeSettings />, prototypeSlot)}

      <SaveBar open={isDirty} onSave={saveSettings} onDiscard={() => setSettings(saved)} />

      <AppHeader />

      <InlineStack align="center">
        <Box width="100%" maxWidth={APP_MAX_WIDTH}>
          <Page
            fullWidth
            title="Slide cart"
            titleMetadata={<Badge>Inactive</Badge>}
            secondaryActions={[{ content: 'Restore to defaults', onAction: restoreDefaults }]}
          >
            <Box paddingBlockEnd="500">
              <InlineStack align="start">
                {!isWide && (
                  <Box paddingInline={{ xs: '400', sm: '0' }} paddingBlockEnd="400">
                    <SectionsMenu deliveryOn={settings.enabled} page={page} onOpen={setPage} />
                  </Box>
                )}
              </InlineStack>

              <InlineGrid columns={isWide ? WIDE_COLUMNS : { xs: 1, lg: TWO_COLUMNS }} gap="400" alignItems="start">
                {isWide && (
                  <Card padding="0">
                    <Box paddingBlock="150">
                      <SlideCartNavigation deliveryOn={settings.enabled} page={page} onOpen={setPage} />
                    </Box>
                  </Card>
                )}

                {page === 'delivery' && <DeliveryCard settings={settings} onChange={setSettings} />}
                {page === 'checkoutButtons' && (
                  <CheckoutButtonsCard settings={settings} onChange={setSettings} onPreviewStep={setPreviewStep} />
                )}
                {page === 'design' && <DesignCard settings={settings} onChange={setSettings} />}
                {page === 'total' && (
                  <TotalCard
                    settings={settings}
                    onChange={setSettings}
                    previewDiscount={previewDiscount}
                    onPreviewDiscountChange={setPreviewDiscount}
                    onPreviewStep={setPreviewStep}
                  />
                )}

                {/* Empty texts show their defaults, as in production. */}
                {page === 'delivery' || (twoSteps && previewStep === 'delivery') ? (
                  <DeliveryPreview settings={preview} header={stepSwitch} discounts={previewDiscounts} />
                ) : (
                  <CartPreview settings={preview} header={stepSwitch} discounts={previewDiscounts} />
                )}
              </InlineGrid>
            </Box>
          </Page>

          {/* APP BRIDGE: toast (shopify.toast.show) – the Shopify admin shows it at the bottom of the page. */}
          {toast && <Toast content={toast} onDismiss={() => setToast(null)} />}
        </Box>
      </InlineStack>
    </>
  );
}

// TEMPORARY – not part of the design: prototype settings in the (otherwise empty) admin navigation, to compare
// variants. Not shown below 768px, where Polaris hides the navigation.
// Shown on the Checkout buttons, Delivery and Totals pages (where it changes something; Delivery: its Primary button
// section, turning it on in "Separate buttons" and its Total section; Totals: the Shipping block) –
// SlideCartSettings renders it into the navigation's slot.
const PROTOTYPE_SLOT_ID = 'prototype-navigation';

function PrototypeSettings() {
  const [actionsVariant, setActionsVariant] = usePersistentState(ACTIONS_VARIANT_KEY, ACTIONS_VARIANT_DEFAULT);
  const [shippingSettings, setShippingSettings] = usePersistentState(SHIPPING_SETTINGS_KEY, SHIPPING_SETTINGS_DEFAULT);
  const [previewControl, setPreviewControl] = usePersistentState(PREVIEW_CONTROL_KEY, PREVIEW_CONTROL_DEFAULT);
  return (
    <Box padding="400">
      <BlockStack gap="400">
        <Select label="Checkout buttons" options={ACTIONS_VARIANTS} value={actionsVariant} onChange={setActionsVariant} />
        <Select
          label="Totals"
          options={SHIPPING_SETTINGS_VARIANTS}
          value={shippingSettings}
          onChange={setShippingSettings}
        />
        <Select label="Preview" options={PREVIEW_CONTROL_VARIANTS} value={previewControl} onChange={setPreviewControl} />
      </BlockStack>
    </Box>
  );
}

// The Shopify admin around the app: dark top bar (with the save bar) and the grey admin navigation (without
// items – only the prototype settings).
renderAdmin(<SlideCartSettings />, {
  topBar: <AdminTopBar />,
  navigation: (
    <Navigation location="/">
      <div id={PROTOTYPE_SLOT_ID} />
    </Navigation>
  ),
});
