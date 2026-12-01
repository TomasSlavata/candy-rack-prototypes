import { useState } from 'react';
import {
  ActionList,
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Icon,
  Image,
  InlineGrid,
  InlineStack,
  Navigation,
  Page,
  Popover,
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
import { CURRENCY, DEFAULT_SETTINGS } from '../settings.js';
import { DeliveryStep } from '../DeliveryStep.jsx';
import { DeliveryCard } from './DeliveryCard.jsx';
import { isCompletePostalCode } from '../postalCode.js';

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
const PREVIEW_SUBTOTAL = 100;
const PREVIEW_COUNTRIES = ['United States'];
const PREVIEW_POSTAL_CODE = '12345';
const PREVIEW_METHODS = [
  { id: 'pickup', title: 'Pickup point', description: '1–2 business days', price: 2.99, pickupPoints: true },
  { id: 'home', title: 'Home delivery', description: '2–3 business days', price: 4.99 },
];
const PREVIEW_PICKUP_POINT = { name: 'Main Street Pickup Point', address: '125 Main Street, Springfield 12345' };

// Status dot after a navigation item: green = the feature is on, grey = off (Figma).
function StatusDot({ on }) {
  return <Box background={on ? 'bg-fill-success' : 'bg-fill-disabled'} borderRadius="100" width="8px" minHeight="8px" />;
}

// Slide cart sections (Figma "SC navigation"). Only Delivery has a page in this prototype – the others do nothing.
function navigationSections(deliveryOn) {
  const item = (content, icon, { on, active, badge } = {}) => ({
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
    active,
  });
  return [
    {
      title: 'General',
      items: [item('Design', PaintBrushFlatIcon), item('Layout', SortIcon), item('Empty cart', CartAbandonedIcon)],
    },
    {
      title: 'Essentials',
      items: [
        item('Top bar', LayoutHeaderIcon),
        item('Cart items', CartIcon),
        item('Discounts', DiscountIcon, { on: true }),
        item('Total', CashDollarIcon, { on: true }),
        item('Checkout buttons', ButtonIcon),
      ],
    },
    {
      title: 'Offers',
      items: [
        item('Line item', ListBulletedIcon, { on: false }),
        item('Free gift', GiftCardIcon, { on: false }),
        item('Cart block', TextInRowsIcon, { on: true }),
      ],
    },
    {
      title: 'Features',
      items: [
        item('Announcement bar', MegaphoneIcon, { on: false }),
        item('Rewards bar', RewardIcon, { on: false }),
        item('Custom text', InfoIcon, { on: false }),
        item('Terms and conditions', CheckboxIcon, { on: false }),
        item('Delivery', DeliveryIcon, { on: deliveryOn, active: true, badge: <Badge tone="info">New</Badge> }),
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
function SlideCartNavigation({ deliveryOn }) {
  return (
    <BlockStack gap="100">
      {navigationSections(deliveryOn).map(({ title, items }) => (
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
function SectionsMenu({ deliveryOn }) {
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
        <SlideCartNavigation deliveryOn={deliveryOn} />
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

// Interactive preview of the Delivery step with the edited settings (before they're saved) – the same
// component the storefront shows. Starts in Figma state 1.3.1; edits to the settings keep its state.
// Back, Change, close and "Continue to checkout" after a valid choice do nothing.
function DeliveryPreview({ settings }) {
  const { lgUp } = useBreakpoints();
  const [postalCode, setPostalCode] = useState(PREVIEW_POSTAL_CODE);
  const [selectedId, setSelectedId] = useState(null);
  const [errors, setErrors] = useState({});
  const [errorKey, setErrorKey] = useState(undefined);

  const changePostalCode = (value) => {
    setPostalCode(value);
    if (value.trim() !== '') {
      setErrors((current) => ({ ...current, postalCode: false }));
    } else {
      setSelectedId(null);
      setErrors((current) => ({ ...current, method: false }));
    }
  };

  const continueToCheckout = () => {
    // Methods show only for a complete postal code (DeliveryStep).
    const complete = isCompletePostalCode(PREVIEW_COUNTRIES[0], postalCode);
    const found = { postalCode: !complete, method: complete && !selectedId };
    if (!found.postalCode && !found.method) return;
    setErrors(found);
    setErrorKey((key) => (key ?? 0) + 1);
  };

  return (
    <div style={lgUp ? PREVIEW_STICKY_STYLE : undefined}>
      <Card padding="0">
        <DeliveryStep
          settings={settings}
          currency={CURRENCY}
          subtotal={PREVIEW_SUBTOTAL}
          countries={PREVIEW_COUNTRIES}
          country={PREVIEW_COUNTRIES[0]}
          postalCode={postalCode}
          methods={PREVIEW_METHODS}
          selectedId={selectedId}
          pickupPoint={selectedId === 'pickup' ? PREVIEW_PICKUP_POINT : null}
          errors={errors}
          errorKey={errorKey}
          corners="square"
          onPostalCodeChange={changePostalCode}
          onSelectMethod={(id) => {
            setSelectedId(id);
            setErrors((current) => ({ ...current, method: false }));
          }}
          onContinue={continueToCheckout}
        />
      </Card>
    </div>
  );
}

function SlideCartSettings() {
  const isWide = useMediaQuery(WIDE_LAYOUT_QUERY);
  // `saved` lives in the browser (survives reloads, shared with the storefront part), `settings` is the edited copy.
  const [saved, save, reset] = useFeatureSettings(DEFAULT_SETTINGS);
  const [settings, setSettings] = useState(saved);
  const isDirty = JSON.stringify(settings) !== JSON.stringify(saved);
  const [toast, setToast] = useState(null);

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
                    <SectionsMenu deliveryOn={settings.enabled} />
                  </Box>
                )}
              </InlineStack>

              <InlineGrid columns={isWide ? WIDE_COLUMNS : { xs: 1, lg: TWO_COLUMNS }} gap="400" alignItems="start">
                {isWide && (
                  <Card padding="0">
                    <Box paddingBlock="150">
                      <SlideCartNavigation deliveryOn={settings.enabled} />
                    </Box>
                  </Card>
                )}

                <DeliveryCard settings={settings} onChange={setSettings} />

                <DeliveryPreview settings={settings} />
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

// The Shopify admin around the app: dark top bar (with the save bar) and the grey admin navigation (without items).
renderAdmin(<SlideCartSettings />, {
  topBar: <AdminTopBar />,
  navigation: <Navigation location="/" />,
});
