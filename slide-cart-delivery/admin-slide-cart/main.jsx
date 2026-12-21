import { useEffect, useRef, useState } from 'react';
import {
  ActionList,
  Badge,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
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
import { AdminTopBar, SaveBar, highlightSaveBar } from '../../shared/custom/SaveBar.jsx';
import { useMediaQuery } from '../../shared/custom/useMediaQuery.js';
import { useFeatureSettings } from '../../shared/usePersistentState.js';
import appIcon from '../../shared/admin/candy-rack-icon.png';
import {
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
import { SectionCard } from './SectionCard.jsx';
import { DiscountsCard } from './DiscountsCard.jsx';
import { TermsSettings } from './SectionSettings.jsx';
import { RewardBarCard } from '../../reward-bar-tiers/admin-slide-cart/RewardBarCard.jsx';
import { RewardsBar } from '../../reward-bar-tiers/RewardsBar.jsx';
import { AnnouncementBar } from '../../shared/storefront/AnnouncementBar.jsx';
import { parseAmount } from '../../reward-bar-tiers/settings.js';
import { usePersistentState } from '../../shared/usePersistentState.js';
import { CheckoutButtons } from '../CheckoutButtons.jsx';
import { designStyle } from '../design.js';
import { discountSectionProps } from '../discounts.js';
import { PREVIEW_DISCOUNT_CODE, SlideCart, formatMoney, priceCart } from '../../shared/storefront/SlideCart.jsx';
import dayCream from '../../shared/storefront/images/day-cream.png';
import giftPackaging from '../../shared/storefront/images/gift_packaging.png';
import handCreamSamples from '../../shared/storefront/images/handcream_samples.png';
import lipBalm from '../../shared/storefront/images/lipbalm.png';
import nightCream from '../../shared/storefront/images/nightcream.png';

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
// While Description and price font size is edited, the methods show a description too (DeliveryPreview).
const PREVIEW_DESCRIPTIONS = { pickup: '1–2 business days', home: '2–4 business days' };
const PREVIEW_PICKUP_POINT = { name: 'Main Street Pickup Point', address: '125 Main Street, Springfield 12345' };

// Status dot after a navigation item: green = the feature is on, grey = off (Figma).
function StatusDot({ on }) {
  return <Box background={on ? 'bg-fill-success' : 'bg-fill-disabled'} borderRadius="100" width="8px" minHeight="8px" />;
}

// Slide cart sections (Figma "SC navigation", changed: Offers before Essentials, Empty cart in Essentials). The ones with `opens` have a page in this prototype – the others do
// nothing. `page` is the open one, `onOpen(page)` opens another. `sections` – which are on (SECTIONS_DEFAULT); an
// offer placement's dot is green when it has an active offer.
function navigationSections(deliveryOn, sections, page, onOpen) {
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
        item('Layout', SortIcon, { opens: 'layout' }),
      ],
    },
    {
      title: 'Offers',
      items: [
        item('Line item', ListBulletedIcon, { on: sections.lineItem, opens: 'lineItem' }),
        item('Free gift', GiftCardIcon, { on: sections.freeGift, opens: 'freeGift' }),
        item('Cart block', TextInRowsIcon, { on: sections.cartBlock, opens: 'cartBlock' }),
      ],
    },
    {
      title: 'Essentials',
      items: [
        item('Top bar', LayoutHeaderIcon, { opens: 'topBar' }),
        item('Cart items', CartIcon, { opens: 'cartItems' }),
        item('Discounts', DiscountIcon, { on: sections.discounts, opens: 'discounts' }),
        item('Totals', CashDollarIcon, { opens: 'total' }),
        item('Checkout buttons', ButtonIcon, { opens: 'checkoutButtons' }),
        item('Empty cart', CartAbandonedIcon, { opens: 'emptyCart' }),
      ],
    },
    {
      title: 'Features',
      items: [
        item('Announcement bar', MegaphoneIcon, { on: sections.announcementBar, opens: 'announcementBar' }),
        item('Rewards bar', RewardIcon, { on: sections.rewardsBar, opens: 'rewardsBar' }),
        item('Custom text', InfoIcon, { on: sections.customText, opens: 'customText' }),
        item('Terms and conditions', CheckboxIcon, { on: sections.terms, opens: 'terms' }),
        item('Delivery', DeliveryIcon, { on: deliveryOn, opens: 'delivery', badge: <Badge tone="info">New</Badge> }),
        item('Custom block (body)', LayoutBlockIcon, { on: sections.customBlockBody, opens: 'customBlockBody' }),
        item('Custom block (footer)', LayoutBlockIcon, { on: sections.customBlockFooter, opens: 'customBlockFooter' }),
      ],
    },
  ];
}

// The slide cart sections, as close to production as Polaris allows: each group its own list, so there are
// no dividers between them (one ActionList with several sections draws them); the group name 12px medium
// grey, 20px from the card's edge and 18px from its top (with the card's 6px); items start 12px from the edge.
// Production items are taller (36px) with a medium label – ActionList can't do that, kept as is.
function SlideCartNavigation({ deliveryOn, sections, page, onOpen }) {
  return (
    <BlockStack gap="100">
      {navigationSections(deliveryOn, sections, page, onOpen).map(({ title, items }) => (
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
function SectionsMenu({ deliveryOn, sections, page, onOpen }) {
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
          sections={sections}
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

// The preview card; with a header (the Cart / Delivery switch), the header sits on a grey
// box that shows from behind the card's top (Figma "4.2 Preview • Gray 7 • Border" 21578:23552): surface secondary
// active with the card's shadow and corner radius.
function PreviewFrame({ header, children }) {
  if (!header) return <Card padding="0">{children}</Card>;
  return (
    // The grey box is a Card itself: its shadow-100 (with the bevel) and corner radius, as in Figma. The preview
    // card in it has no shadow, just a 1px line on top, against the grey header: Figma strokes it outside with
    // rgba(204, 204, 204, 0.5) (the bevel's top edge), so the grey box clips it on the other sides – a border
    // there would double the bevel. The nearest Polaris token is `border`.
    <Card padding="0" background="bg-surface-secondary-active">
      {header}
      <Box
        background="bg-surface"
        borderRadius="300"
        borderBlockStartWidth="025"
        borderColor="border"
        overflowX="hidden"
        overflowY="hidden"
      >
        {children}
      </Box>
    </Card>
  );
}

// The sample free shipping code (DISCOUNT_CODES in SlideCart.jsx) for Totals' Free shipping value.
const FREE_SHIPPING_CODE = 'FREE';
// The preview shows a state only while a setting seen in it is edited (fieldEditing in SlideCartSettings) – the
// state's group by the setting's key (editPreviewGroups). The Rewards bar's tier texts have their own keys
// (`rewardsBar:<tier id>:textBefore` | `…:textAfter`, see rewardsBarGroup).
const EDIT_PREVIEW_GROUPS = {
  // Delivery
  postalCodeError: 'postalCodeError',
  fieldFontSize: 'postalCodeError',
  bannerText: 'infoBox',
  shippingMethodError: 'methodError',
  bannerFontSize: 'banner',
  selectDifferentLabel: 'chosen',
  selectDifferentFontSize: 'chosen',
  optionBackground: 'methods',
  methodNameFontSize: 'methods',
  descriptionFontSize: 'descriptions',
  changeLinkLabel: 'pickup',
  changeLinkFontSize: 'pickup',
  changeLinkColor: 'pickup',
  // Design
  errorColor: 'stockError',
  checkmarkColor: 'checkbox',
  accentColor: 'accent',
  // Discounts: what's in the open section – the field and Apply, the error under the field, Apply as while
  // hovered, the tag of an applied code. (The title shows anyway.)
  discountPlaceholder: 'discountOpen',
  discountButtonLabel: 'discountOpen',
  discountButtonFontSize: 'discountOpen',
  discountButtonBg: 'discountOpen',
  discountButtonText: 'discountOpen',
  discountButtonBorder: 'discountOpen',
  discountButtonBorderWidth: 'discountOpen',
  discountButtonBorderColor: 'discountOpen',
  discountButtonBgHover: 'discountHover',
  discountButtonTextHover: 'discountHover',
  discountButtonBorderHover: 'discountHover',
  discountErrorMessage: 'discountError',
  discountErrorFontSize: 'discountError',
  discountTagFontSize: 'discountTag',
  // Terms and conditions: the required consent error.
  termsErrorMessage: 'termsError',
  // Totals
  subtotalTitle: 'orderDiscount',
  subtotalFontSize: 'orderDiscount',
  shippingValue: 'notSelected',
  freeShippingValue: 'freeShipping',
  // Checkout buttons: the hover colors – the button as while hovered.
  primaryBgHover: 'primaryHover',
  primaryTextHover: 'primaryHover',
  primaryBorderHover: 'primaryHover',
  secondaryBgHover: 'secondaryHover',
  secondaryTextHover: 'secondaryHover',
  secondaryBorderHover: 'secondaryHover',
};
// The checkout button whose hover color is edited looks as while hovered (CheckoutButtons.css).
const buttonHoverClass = (button) => (button ? `sf-CheckoutButtons-showHover--${button}` : undefined);
const INITIAL_DELIVERY_STATE = { postalCode: PREVIEW_POSTAL_CODE, selectedId: null, errors: {}, errorKey: undefined };
// The Delivery step's state for an error or a chosen method; errors scroll into view (errorKey).
function deliveryStateFor(value, current) {
  const postalCode = current.postalCode.trim() === '' ? PREVIEW_POSTAL_CODE : current.postalCode;
  const errorKey = (current.errorKey ?? 0) + 1;
  if (value === 'postalCodeError') return { postalCode: '', selectedId: null, errors: { postalCode: true }, errorKey };
  if (value === 'methodError') return { postalCode, selectedId: null, errors: { method: true }, errorKey };
  return { ...current, postalCode, selectedId: value === 'none' ? null : (current.selectedId ?? 'pickup'), errors: {} };
}

// Interactive preview of the Delivery step with the edited settings (before they're saved) – the same
// component the storefront shows. Starts in Figma state 1.3.1; edits to the settings keep its state.
// Back, Change, close and "Checkout" after a valid choice do nothing.
// discounts – { codes, onChange }: the applied discount codes, shared with the cart preview.
function DeliveryPreview({ settings, header, discounts, state, onStateChange, buttonHover }) {
  const { lgUp } = useBreakpoints();
  // The preview's state lives in SlideCartSettings, so editing a setting can set it too (deliveryStateFor).
  const { postalCode, selectedId, errors, errorKey } = state;
  const update = (change) => onStateChange((current) => ({ ...current, ...change(current) }));
  const setPostalCode = (value) => update(() => ({ postalCode: value }));
  const setSelectedId = (id) => update(() => ({ selectedId: id }));
  const setErrors = (next) => update((current) => ({ errors: typeof next === 'function' ? next(current.errors) : next }));
  const setErrorKey = (next) => update((current) => ({ errorKey: next(current.errorKey) }));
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
        <div style={designStyle(settings)} className={buttonHoverClass(buttonHover)}>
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
            methods={
              state.descriptions
                ? PREVIEW_METHODS.map((method) => ({ ...method, description: PREVIEW_DESCRIPTIONS[method.id] }))
                : PREVIEW_METHODS
            }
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
  // As the production admin preview (PreviewCard MOCK_CART_DATA). Its free gift line is PREVIEW_FREE_GIFT.
  { id: 'day-cream', title: 'Day Cream', variant: '160 ml', price: 14.99, compareAtPrice: 17.99, quantity: 1, image: dayCream },
];

// The offers of the production admin preview (PreviewCard). Each placement shows in the preview when it has an
// active offer, and always on its own section (see "Offers in the preview" in TODO.md).
const PREVIEW_FREE_GIFT = {
  id: 'hand-cream-samples',
  title: 'Hand Cream • samples',
  variant: '160 ml',
  price: 0,
  originalPrice: 4.99,
  quantity: 1,
  image: handCreamSamples,
  gift: { badge: 'Free' },
};
const PREVIEW_LINE_ITEM_OFFER = { title: 'Gift Packaging', price: 9.99, image: giftPackaging };
const PREVIEW_CART_BLOCK = {
  title: 'Get extras for your product',
  offers: [
    { id: 'lip-balm', title: 'Lip Balm', badge: '20% Off', price: 3.99, originalPrice: 4.99, image: lipBalm },
    { id: 'night-cream', title: 'Night Cream', badge: '20% Off', price: 11.99, originalPrice: 14.99, image: nightCream },
  ],
};

// TEMPORARY: the sections without (all) their settings in this prototype – on or off, offer placements with or without an
// active offer (the green dot in the navigation). Not saved with the settings: the prototype keeps it in the
// browser. Defaults as a new store in production: Discounts on, the rest off / no offers.
const SECTIONS_KEY = 'slide-cart-delivery:sections';
const SECTIONS_DEFAULT = {
  discounts: true,
  rewardsBar: false,
  terms: false,
  lineItem: false,
  freeGift: false,
  cartBlock: false,
  announcementBar: false,
  customText: true,
  customBlockBody: false,
  customBlockFooter: false,
};

// The sections with a page here but no settings in this prototype (SectionCard).
const SECTION_PAGES = {
  discounts: { title: 'Discounts', key: 'discounts' },
  rewardsBar: { title: 'Rewards bar', key: 'rewardsBar' },
  terms: { title: 'Terms and conditions', key: 'terms' },
  lineItem: { title: 'Line item offers', key: 'lineItem', noOffersText: "You don't have any active line item offers." },
  freeGift: { title: 'Free gift offers', key: 'freeGift', noOffersText: "You don't have any active free gift offers." },
  cartBlock: { title: 'Cart block offers', key: 'cartBlock', noOffersText: "You don't have any active embedded block offers." },
  // Placeholders: only skeleton settings (Custom text, Announcement bar: shown in the preview when on or open;
  // Empty cart: the preview shows the empty cart).
  layout: { title: 'Layout', key: 'layout' },
  emptyCart: { title: 'Empty cart', key: 'emptyCart' },
  topBar: { title: 'Top bar', key: 'topBar' },
  cartItems: { title: 'Cart items', key: 'cartItems' },
  announcementBar: { title: 'Announcement bar', key: 'announcementBar' },
  customText: { title: 'Custom text', key: 'customText' },
  customBlockBody: { title: 'Custom block (body)', key: 'customBlockBody' },
  customBlockFooter: { title: 'Custom block (footer)', key: 'customBlockFooter' },
};
const OFFER_PAGES = ['lineItem', 'freeGift', 'cartBlock'];
// Sections whose page has only skeleton settings.
const PLACEHOLDER_PAGES = [
  'layout',
  'emptyCart',
  'topBar',
  'cartItems',
  'announcementBar',
  'customText',
  'customBlockBody',
  'customBlockFooter',
];

// Rewards bar in the preview while a tier's text is edited: the cart total the bar shows (the cart's own prices stay)
// and the tier whose "Text after reward" stays shown – `null`: the cart's total, as at first.
//   Text before reward – between the previous tier's amount and this one's (the cart's total if it's there)
//   Text after reward – this tier's amount; the last tier's shows on its own (all rewards reached), the others'
//   only for a moment after they unlock, so it's held (RewardsBar's heldAfterText)
function rewardsBarPreviewFor(rewardsBar, tierId, key, cartTotal) {
  const tiers = rewardsBar.tiers
    .map((tier) => ({ id: tier.id, amount: parseAmount(tier.minimumAmount) }))
    .filter((tier) => tier.amount !== null)
    .sort((a, b) => a.amount - b.amount);
  const index = tiers.findIndex((tier) => tier.id === tierId);
  if (index === -1) return null;
  const { amount } = tiers[index];
  if (key === 'textAfter') return { total: amount, heldAfterText: index < tiers.length - 1 ? tierId : undefined };
  const from = index === 0 ? 0 : tiers[index - 1].amount;
  return { total: cartTotal >= from && cartTotal < amount ? null : (from + amount) / 2, heldAfterText: undefined };
}

// The preview cart with the stock error (while Design's Error message color is edited): 2 in stock, both in the cart.
const PREVIEW_CART_STOCK_ERROR = PREVIEW_CART.map((item) => ({ ...item, quantity: 2, available: 2, stockError: true }));

// discounts – { codes, onChange }: the applied discount codes, shared with the Delivery step preview.
// stockError – the product shows the stock error (while Design's Error message color is edited).
// terms – { checked, onChange, error, errorMessage, required, onCheckout }: the Terms and conditions checkbox above
//         the buttons; onCheckout – the cart step's primary button was pressed (checks the required consent).
// offers – { lineItem, freeGift, cartBlock }: which offer placements show.
// rewardsBar – { total, heldAfterText } (rewardsBarPreviewFor; total null: the cart's) or null: no rewards bar.
// customText – the Custom text feature's line under the total: production's default text, with Delivery on the
//              text a merchant would write for it.
// empty – the empty cart (Empty cart section), as production's preview.
// announcementBar – the announcement bar shows, above the rewards bar (both stay at the top while the products scroll).
// focusStepper – the quantity stepper as while typing in it; buttonHover – 'primary' | 'secondary': that checkout
//                button as while hovered (both while their color is edited).
function CartPreview({
  settings,
  header,
  discounts,
  stockError = false,
  terms,
  offers,
  rewardsBar,
  customText,
  empty,
  announcementBar,
  focusStepper,
  buttonHover,
}) {
  const { lgUp } = useBreakpoints();
  const items = empty ? [] : [...(stockError ? PREVIEW_CART_STOCK_ERROR : PREVIEW_CART), ...(offers.freeGift ? [PREVIEW_FREE_GIFT] : [])];
  const total = priceCart(items, discounts?.codes).total;
  return (
    <div style={lgUp ? PREVIEW_STICKY_STYLE : undefined}>
      <PreviewFrame header={header}>
        <div style={designStyle(settings)} className={buttonHoverClass(buttonHover)}>
          <SlideCart
            items={items}
            currency={CURRENCY}
            lineItemOffer={offers.lineItem ? PREVIEW_LINE_ITEM_OFFER : undefined}
            cartBlock={offers.cartBlock ? PREVIEW_CART_BLOCK : undefined}
            top={
              (announcementBar || rewardsBar) && (
                <>
                  {announcementBar && <AnnouncementBar />}
                  {rewardsBar && (
                    // A new state while a tier's text is edited shows at once (a new bar), without the bar moving
                    // there and the unlocked tier's "Text after reward" first.
                    <RewardsBar
                      key={`${rewardsBar.total ?? 'cart'}-${rewardsBar.heldAfterText ?? ''}`}
                      settings={{ ...settings.rewardsBar, enabled: true }}
                      cartTotal={rewardsBar.total ?? total}
                      heldAfterText={rewardsBar.heldAfterText}
                    />
                  )}
                </>
              )
            }
            stickyTop
            focusStepper={focusStepper}
            totalLabel={settings.totalTitle}
            totals={cartTotals(settings)}
            discounts={discounts}
            note={
              customText
                ? settings.enabled
                  ? 'Shipping is calculated in the next step'
                  : 'Taxes and shipping calculated at checkout'
                : undefined
            }
            terms={terms}
            actions={
              <CheckoutButtons
                settings={settings}
                label={settings.cartButtonLabel.replaceAll(TOTAL_VARIABLE, formatMoney(total, CURRENCY))}
                onPrimary={terms?.onCheckout}
              />
            }
          />
        </div>
      </PreviewFrame>
    </div>
  );
}

function SlideCartSettings() {
  // The open slide cart section: 'delivery', 'total', 'checkoutButtons', 'design' or one of SECTION_PAGES (the others
  // have no page here).
  const [page, setPage] = useState('delivery');
  // Turning a feature on or off is confirmed in the save bar, like the settings: `savedSections` lives in the
  // browser, `sections` is the edited copy the navigation and the preview show.
  const [storedSections, saveSections] = usePersistentState(SECTIONS_KEY, SECTIONS_DEFAULT);
  const savedSections = { ...SECTIONS_DEFAULT, ...storedSections };
  const [sections, setSections] = useState(savedSections);
  const isWide = useMediaQuery(WIDE_LAYOUT_QUERY);
  // `saved` lives in the browser (survives reloads, shared with the storefront part), `settings` is the edited copy.
  const [saved, save, reset] = useFeatureSettings(DEFAULT_SETTINGS);
  const [settings, setSettings] = useState(saved);
  const isDirty =
    JSON.stringify(settings) !== JSON.stringify(saved) || JSON.stringify(sections) !== JSON.stringify(savedSections);
  const [toast, setToast] = useState(null);
  const preview = withDefaultTexts(settings);
  // The Discounts settings the previews' Discount section shows (cart step and Delivery step).
  const discountSettings = discountSectionProps(preview);
  // With Delivery on, Checkout buttons and Totals preview both steps – picked above the preview, or by focusing a
  // field (Checkout buttons: the step that shows that button; Totals: the Delivery step for the Shipping block).
  const twoSteps = (page === 'checkoutButtons' || page === 'total') && settings.enabled;
  const [previewStep, setPreviewStep] = useState('cart');
  // The previews' Discount section, as in production: no code can be applied (Apply shows the error). Editing a
  // setting seen with an order discount (Totals' Subtotal and discounts, Discounts' Tag) adds the fixed ORDER10.
  const [previewDiscount, setPreviewDiscount] = useState(false);
  // Editing Totals' Free shipping value (with Delivery on) adds the sample FREE code.
  const [previewFreeShipping, setPreviewFreeShipping] = useState(false);
  const previewDiscounts = {
    codes: [...(previewDiscount ? [PREVIEW_DISCOUNT_CODE] : []), ...(previewFreeShipping ? [FREE_SHIPPING_CODE] : [])],
    onChange: () => {},
    preview: true,
  };
  // The Delivery step preview's state (postal code, chosen method, errors) – here, so editing a setting can set it.
  const [deliveryState, setDeliveryState] = useState(INITIAL_DELIVERY_STATE);
  // Editing Design's Error message color: the stock error in the cart preview.
  const [previewStockError, setPreviewStockError] = useState(false);
  // Editing Design's Checkmark or Accent color: the Terms and conditions checkbox, checked, even without Terms and
  // conditions on.
  const [previewTerms, setPreviewTerms] = useState(false);
  const [previewTermsChecked, setPreviewTermsChecked] = useState(false);
  // Editing Design's Accent color: the quantity stepper looks as while typing in it.
  const [previewStepperFocus, setPreviewStepperFocus] = useState(false);
  // Editing a checkout button's hover color: that button ('primary' | 'secondary') looks as while hovered.
  const [previewButtonHover, setPreviewButtonHover] = useState(null);
  // Editing Terms and conditions' Error message: the required consent error (the box unchecked).
  const [previewTermsError, setPreviewTermsError] = useState(false);
  // Editing Discounts' Error message (or its size): the section open with the error; Tag: the section open.
  const [previewDiscountError, setPreviewDiscountError] = useState(false);
  const [previewDiscountOpen, setPreviewDiscountOpen] = useState(false);
  // Editing a Rewards bar tier's text: the bar where that text shows (rewardsBarPreviewFor), null – as at first.
  const [previewRewardsBar, setPreviewRewardsBar] = useState(null);
  // Leaving a section resets the preview to its default state: what one section showed doesn't carry over to the
  // next (the previews remount too, so their own state – typed codes, open pickers, clicks – resets).
  // Editing a setting whose state the preview doesn't show (EDIT_PREVIEW_GROUPS) shows it and puts the preview back
  // afterwards – only what editing changed, so a state clicked in the preview stays. Going to the next field keeps what
  // is shown if that field is seen in it too (no flicker); otherwise the preview goes back first and then shows the
  // next field's state. The end of editing waits a moment, so going from a field to its color picker isn't one.
  //   key – the field being edited; group – the state shown for it; undo – puts back what editing changed
  const editPreview = useRef({ key: null, group: null, undo: null, timer: null });
  const releaseEditPreview = () => {
    clearTimeout(editPreview.current.timer);
    editPreview.current = { key: null, group: null, undo: null, timer: null };
  };
  // A functional update, so it starts from the state the previous group's undo put back; undo restores the value
  // only if this changed it.
  const showWhileEditing = (setter, next) => {
    let before;
    let after;
    setter((current) => {
      before = current;
      after = typeof next === 'function' ? next(current) : next;
      return after;
    });
    return () => {
      if (after !== before) setter(before);
    };
  };
  const all = (...undos) => () => undos.forEach((undo) => undo());
  const hasPostalCode = (state) => state.postalCode.trim() !== '';
  // The Delivery step's methods shown (a postal code, no postal code error).
  const withMethods = (state) =>
    hasPostalCode(state) && !state.errors.postalCode
      ? state
      : { ...state, postalCode: PREVIEW_POSTAL_CODE, errors: { ...state.errors, postalCode: false } };
  // Each group: show() – shows its state, returns the undo.
  const editPreviewGroups = {
    // Delivery – the step's states.
    postalCodeError: {
      show: () => showWhileEditing(setDeliveryState, (current) => deliveryStateFor('postalCodeError', current)),
    },
    // The info box: no postal code yet.
    infoBox: {
      show: () =>
        showWhileEditing(setDeliveryState, (current) => ({ ...current, postalCode: '', selectedId: null, errors: {} })),
    },
    methodError: {
      show: () => showWhileEditing(setDeliveryState, (current) => deliveryStateFor('methodError', current)),
    },
    // Banners' font size: the info box or the error box.
    banner: {
      show: () => editPreviewGroups.infoBox.show(),
    },
    methods: {
      show: () => showWhileEditing(setDeliveryState, withMethods),
    },
    // The methods with a description each (the preview's methods have none).
    descriptions: {
      show: () => showWhileEditing(setDeliveryState, (current) => ({ ...withMethods(current), descriptions: true })),
    },
    // A method chosen (Grouped variant: "Select different shipping method" under it) – the one chosen, else Home
    // delivery.
    chosen: {
      show: () =>
        showWhileEditing(setDeliveryState, (current) => ({
          ...withMethods(current),
          selectedId: current.selectedId ?? 'home',
          errors: {},
        })),
    },
    // The Change link: the pickup method chosen (with its point).
    pickup: {
      show: () =>
        showWhileEditing(setDeliveryState, (current) => ({ ...withMethods(current), selectedId: 'pickup', errors: {} })),
    },
    // Design
    stockError: {
      show: () => showWhileEditing(setPreviewStockError, true),
    },
    // The Terms and conditions checkbox checked: with T&C on it's there, otherwise it's added.
    checkbox: {
      show: () =>
        all(
          showWhileEditing(setPreviewTerms, (current) => current || !sections.terms),
          showWhileEditing(setPreviewTermsChecked, true),
        ),
    },
    // The accent: the checked checkbox and the quantity stepper as while typing in it.
    accent: {
      show: () => all(editPreviewGroups.checkbox.show(), showWhileEditing(setPreviewStepperFocus, true)),
    },
    // Totals (the field's focus also picks the step: TotalCard's onPreviewStep)
    orderDiscount: {
      show: () => showWhileEditing(setPreviewDiscount, true),
    },
    // Shipping value: the Delivery step with no method chosen.
    notSelected: {
      show: () => showWhileEditing(setDeliveryState, (current) => ({ ...current, selectedId: null })),
    },
    // The free shipping code and a method chosen (the Shipping row shows the code only then).
    freeShipping: {
      show: () => {
        setPreviewStep('delivery');
        return all(
          showWhileEditing(setDeliveryState, (current) =>
            withMethods(current) === current && current.selectedId ? current : deliveryStateFor('selected', current),
          ),
          showWhileEditing(setPreviewFreeShipping, true),
        );
      },
    },
    // Discounts: the section open.
    discountOpen: {
      show: () => showWhileEditing(setPreviewDiscountOpen, true),
    },
    // Apply as while hovered (the section opens with it).
    discountHover: {
      show: () => showWhileEditing(setPreviewButtonHover, 'discount'),
    },
    // The section open with the error (as after Apply).
    discountError: {
      show: () => showWhileEditing(setPreviewDiscountError, true),
    },
    // The tag of an applied code: the order discount, the section open.
    discountTag: {
      show: () => all(showWhileEditing(setPreviewDiscount, true), showWhileEditing(setPreviewDiscountOpen, true)),
    },
    // Terms and conditions: the box unchecked with the error under it.
    termsError: {
      show: () => all(showWhileEditing(setPreviewTermsError, true), showWhileEditing(setPreviewTermsChecked, false)),
    },
    // Checkout buttons
    primaryHover: {
      show: () => showWhileEditing(setPreviewButtonHover, 'primary'),
    },
    secondaryHover: {
      show: () => showWhileEditing(setPreviewButtonHover, 'secondary'),
    },
  };
  // A Rewards bar tier's text (`rewardsBar:<tier id>:textBefore` | `…:textAfter`): the bar where it shows.
  const cartTotalNow = priceCart(PREVIEW_CART, previewDiscounts.codes).total;
  const rewardsBarGroup = (key) => {
    const [, tierId, textKey] = key.split(':');
    const target = rewardsBarPreviewFor(settings.rewardsBar, tierId, textKey, cartTotalNow);
    return { show: () => showWhileEditing(setPreviewRewardsBar, target) };
  };
  const groupOf = (group) => (group.startsWith('rewardsBar:') ? rewardsBarGroup(group) : editPreviewGroups[group]);
  const fieldEditing = (key, editing) => {
    const group = EDIT_PREVIEW_GROUPS[key] ?? (key.startsWith('rewardsBar:') ? key : null);
    const current = editPreview.current;
    if (editing) {
      clearTimeout(current.timer);
      if (group && group === current.group) {
        editPreview.current = { ...current, key, timer: null };
        return;
      }
      // A field with no state of its own is seen as the preview is at first: what the previous field showed goes.
      if (!group) {
        current.undo?.();
        editPreview.current = { key, group: null, undo: null, timer: null };
        return;
      }
      // Another state: the previous field's goes and this field's shows – both in one render, so nothing flickers
      // (a state the merchant clicked in the preview stays: undo puts back only what editing changed).
      current.undo?.();
      editPreview.current = { key, group, undo: groupOf(group).show(), timer: null };
    } else if (current.key === key) {
      // Only the field being edited ends it – a field's end can come after the next field's start (a color field
      // waits a moment, see ColorField).
      current.timer = setTimeout(() => {
        current.undo?.();
        editPreview.current = { key: null, group: null, undo: null, timer: null };
      }, 0);
    }
  };
  const openPage = (next) => {
    // As in production: with unsaved changes another section doesn't open – they have to be saved or discarded
    // first, and the save bar draws attention to itself.
    if (isDirty) {
      if (next !== page) highlightSaveBar();
      return;
    }
    setPage(next);
    setPreviewStep('cart');
    setPreviewDiscount(false);
    setPreviewFreeShipping(false);
    setDeliveryState(INITIAL_DELIVERY_STATE);
    setPreviewStockError(false);
    setPreviewStepperFocus(false);
    setPreviewButtonHover(null);
    releaseEditPreview();
    setPreviewTerms(false);
    setPreviewTermsChecked(false);
    setPreviewTermsError(false);
    setPreviewDiscountError(false);
    setPreviewDiscountOpen(false);
    setPreviewRewardsBar(null);
  };
  // With Delivery on, Checkout buttons and Totals: the Cart / Delivery switch above the preview.
  const stepSwitch = twoSteps && (
    <Box paddingBlock="300" paddingInline="400">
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
    saveSections(sections);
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
      <SaveBar
        open={isDirty}
        onSave={saveSettings}
        onDiscard={() => {
          setSettings(saved);
          setSections(savedSections);
        }}
      />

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
                    <SectionsMenu deliveryOn={settings.enabled} sections={sections} page={page} onOpen={openPage} />
                  </Box>
                )}
              </InlineStack>

              <InlineGrid columns={isWide ? WIDE_COLUMNS : { xs: 1, lg: TWO_COLUMNS }} gap="400" alignItems="start">
                {isWide && (
                  <Card padding="0">
                    <Box paddingBlock="150">
                      <SlideCartNavigation deliveryOn={settings.enabled} sections={sections} page={page} onOpen={openPage} />
                    </Box>
                  </Card>
                )}

                {page === 'delivery' && (
                  <DeliveryCard
                    settings={settings}
                    onChange={setSettings}
                    onFieldEditing={fieldEditing}
                  />
                )}
                {page === 'checkoutButtons' && (
                  <CheckoutButtonsCard
                    settings={settings}
                    onChange={setSettings}
                    onPreviewStep={setPreviewStep}
                    onFieldEditing={fieldEditing}
                  />
                )}
                {page === 'design' && (
                  <DesignCard
                    settings={settings}
                    onChange={setSettings}
                    onFieldEditing={fieldEditing}
                  />
                )}
                {/* Rewards bar: the section of the reward bar tiers prototype, its tier texts editable. */}
                {page === 'rewardsBar' && (
                  <RewardBarCard
                    settings={{ ...settings.rewardsBar, enabled: sections.rewardsBar }}
                    onChange={({ enabled, ...rewardsBar }) => {
                      setSettings({ ...settings, rewardsBar });
                      if (enabled !== sections.rewardsBar) setSections({ ...sections, rewardsBar: enabled });
                    }}
                    editableTexts
                    onFieldEditing={fieldEditing}
                  />
                )}
                {page === 'discounts' && (
                  <DiscountsCard
                    enabled={sections.discounts}
                    onToggle={() => setSections({ ...sections, discounts: !sections.discounts })}
                    settings={settings}
                    onChange={setSettings}
                    onFieldEditing={fieldEditing}
                  />
                )}
                {SECTION_PAGES[page] && !['rewardsBar', 'discounts'].includes(page) && (
                  <SectionCard
                    key={`card-${page}`}
                    title={SECTION_PAGES[page].title}
                    {...(OFFER_PAGES.includes(page)
                      ? { offers: { count: sections[page] ? 1 : 0, noOffersText: SECTION_PAGES[page].noOffersText } }
                      : page in SECTIONS_DEFAULT && {
                          enabled: sections[page],
                          onToggle: () => setSections({ ...sections, [page]: !sections[page] }),
                        })}
                  >
                    {page === 'terms' && (
                      <TermsSettings settings={settings} onChange={setSettings} onFieldEditing={fieldEditing} />
                    )}
                    {/* TEMPORARY: offers are created on the Dashboard – here a switch stands in for an active offer. */}
                    {OFFER_PAGES.includes(page) && (
                      <Checkbox
                        label="Active offer (prototype only)"
                        checked={sections[page]}
                        // Not a setting – applies right away, without the save bar.
                        onChange={(checked) => {
                          setSections({ ...sections, [page]: checked });
                          saveSections({ ...savedSections, [page]: checked });
                        }}
                      />
                    )}
                  </SectionCard>
                )}
                {page === 'total' && (
                  <TotalCard
                    settings={settings}
                    onChange={setSettings}
                    onPreviewStep={setPreviewStep}
                    onFieldEditing={fieldEditing}
                  />
                )}

                {/* Empty texts show their defaults, as in production. */}
                {page === 'delivery' || (twoSteps && previewStep === 'delivery') ? (
                  <DeliveryPreview
                    key={page}
                    settings={preview}
                    header={stepSwitch}
                    discounts={{ ...previewDiscounts, ...discountSettings }}
                    state={deliveryState}
                    onStateChange={setDeliveryState}
                    buttonHover={previewButtonHover}
                  />
                ) : (
                  <CartPreview
                    key={page}
                    settings={preview}
                    header={stepSwitch}
                    discounts={
                      sections.discounts || page === 'discounts'
                        ? {
                            ...previewDiscounts,
                            ...discountSettings,
                            error: previewDiscountError,
                            open: previewDiscountOpen,
                            hover: previewButtonHover === 'discount',
                          }
                        : undefined
                    }
                    stockError={previewStockError}
                    focusStepper={previewStepperFocus}
                    buttonHover={previewButtonHover}
                    terms={
                      sections.terms || page === 'terms' || previewTerms
                        ? {
                            checked: previewTermsChecked,
                            onChange: (checked) => {
                              setPreviewTermsChecked(checked);
                              if (checked) setPreviewTermsError(false);
                            },
                            error: previewTermsError,
                            errorMessage: preview.termsErrorMessage,
                            // Editing Design's Checkmark or Accent color shows the checkbox even without the consent.
                            required: preview.termsRequiredConsent || previewTerms,
                            // As production's preview: the primary button with the box unchecked shows the error
                            // (with Delivery on, "Continue to delivery" – the box is on the cart step).
                            onCheckout: () => {
                              if (preview.termsRequiredConsent && !previewTermsChecked) setPreviewTermsError(true);
                            },
                          }
                        : undefined
                    }
                    // Offer placements: with an active offer, and always on their own section.
                    offers={{
                      lineItem: sections.lineItem || page === 'lineItem',
                      freeGift: sections.freeGift || page === 'freeGift',
                      cartBlock: sections.cartBlock || page === 'cartBlock',
                    }}
                    rewardsBar={sections.rewardsBar || page === 'rewardsBar' ? previewRewardsBar ?? {} : null}
                    customText={sections.customText || page === 'customText'}
                    empty={page === 'emptyCart'}
                    announcementBar={sections.announcementBar || page === 'announcementBar'}
                  />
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

// The Shopify admin around the app: dark top bar (with the save bar) and the grey admin navigation (without
// items).
renderAdmin(<SlideCartSettings />, {
  topBar: <AdminTopBar />,
  navigation: <Navigation location="/" />,
});
