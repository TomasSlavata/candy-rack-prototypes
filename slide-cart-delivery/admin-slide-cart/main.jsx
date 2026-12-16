import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ActionList,
  Badge,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  ChoiceList,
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
import { AdminTopBar, SaveBar, highlightSaveBar } from '../../shared/custom/SaveBar.jsx';
import { useMediaQuery } from '../../shared/custom/useMediaQuery.js';
import { useFeatureSettings } from '../../shared/usePersistentState.js';
import appIcon from '../../shared/admin/candy-rack-icon.png';
import {
  PREVIEW_CONTROL_DEFAULT,
  PREVIEW_CONTROL_KEY,
  PREVIEW_CONTROL_VARIANTS,
  previewControlOf,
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
import { PreviewPopover } from './PreviewPopover.jsx';
import { CheckoutButtonsCard } from './CheckoutButtonsCard.jsx';
import { SectionCard } from './SectionCard.jsx';
import { RewardsBar } from '../../reward-bar-tiers/RewardsBar.jsx';
import { AnnouncementBar } from '../../shared/storefront/AnnouncementBar.jsx';
import { DEFAULT_SETTINGS as REWARDS_BAR_DEFAULTS } from '../../reward-bar-tiers/settings.js';
import { usePersistentState } from '../../shared/usePersistentState.js';
import { CheckoutButtons } from '../CheckoutButtons.jsx';
import { designStyle } from '../design.js';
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
const PREVIEW_PICKUP_POINT = { name: 'Main Street Pickup Point', address: '125 Main Street, Springfield 12345' };

// Status dot after a navigation item: green = the feature is on, grey = off (Figma).
function StatusDot({ on }) {
  return <Box background={on ? 'bg-fill-success' : 'bg-fill-disabled'} borderRadius="100" width="8px" minHeight="8px" />;
}

// Slide cart sections (Figma "SC navigation"). The ones with `opens` have a page in this prototype – the others do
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
        item('Empty cart', CartAbandonedIcon, { opens: 'emptyCart' }),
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

// The preview card; with a header (the Cart / Delivery switch, the Preview popover), the header sits on a grey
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

// TEMPORARY variant "Preview popover": the Delivery page's preview options – the states of the Delivery step whose
// texts and look the Delivery section sets but that only show after clicking in the preview. One at a time (they
// exclude each other); clicking in the preview changes the state too, the popover follows it.
// The sample free shipping code (DISCOUNT_CODES in SlideCart.jsx) for the "Free shipping" option.
const FREE_SHIPPING_CODE = 'FREE';
// Settings seen only in a state the preview doesn't show at first (or that a Preview popover option or a click in
// the preview hides): editing them shows it (fieldEditing in SlideCartSettings) – the state's group by the setting's
// key (editPreviewGroups).
const EDIT_PREVIEW_GROUPS = {
  // Delivery
  postalCodeError: 'postalCodeError',
  bannerText: 'infoBox',
  shippingMethodError: 'methodError',
  bannerFontSize: 'banner',
  optionBackground: 'methods',
  methodNameFontSize: 'methods',
  descriptionFontSize: 'methods',
  changeLinkLabel: 'pickup',
  changeLinkFontSize: 'pickup',
  changeLinkColor: 'pickup',
  // Design
  errorColor: 'stockError',
  checkmarkColor: 'checkbox',
  accentColor: 'accent',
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
const DELIVERY_PREVIEW_STATES = [
  { label: 'No shipping method selected', value: 'none' },
  { label: 'Shipping method selected', value: 'selected' },
  { label: 'Postal code error', value: 'postalCodeError' },
  { label: 'Shipping method error', value: 'methodError' },
];
const deliveryPreviewStateOf = (state) =>
  state.errors.postalCode ? 'postalCodeError' : state.errors.method ? 'methodError' : state.selectedId ? 'selected' : 'none';
// The preview's state for an option; errors scroll into view (errorKey).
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
  // The preview's state lives in SlideCartSettings, so the Preview popover can set it too (deliveryStateFor).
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

// TEMPORARY: the sections without settings in this prototype – on or off, offer placements with or without an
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
// Sections whose page has only skeleton settings – no Preview popover.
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

// Rewards bar in the preview: production's default reward (free shipping from $50.00) and a second tier, so the
// Preview popover's "Reward reached" (the first one) differs from "All rewards reached". The states set the cart
// total the bar shows – the cart's own prices stay.
const PREVIEW_REWARDS_BAR = {
  ...REWARDS_BAR_DEFAULTS,
  enabled: true,
  tiers: [
    { id: 'tier-1', rewardType: 'freeShipping', minimumAmount: '50.00' },
    { id: 'tier-2', rewardType: 'orderDiscount', minimumAmount: '100.00' },
  ],
};
const REWARDS_BAR_STATES = [
  { label: 'In progress', value: 'inProgress' },
  { label: 'Reward reached', value: 'reached' },
  { label: 'All rewards reached', value: 'allReached' },
];
const REWARDS_BAR_TOTALS = { reached: 75, allReached: 100 };

// The preview cart with the stock error (Design's Preview popover, "Stock error"): 2 in stock, both in the cart.
const PREVIEW_CART_STOCK_ERROR = PREVIEW_CART.map((item) => ({ ...item, quantity: 2, available: 2, stockError: true }));

// discounts – { codes, onChange }: the applied discount codes, shared with the Delivery step preview.
// stockError – the product shows the stock error (Design's Preview popover).
// terms – { checked, onChange }: the Terms and conditions checkbox above the buttons (Design's Preview popover).
// offers – { lineItem, freeGift, cartBlock }: which offer placements show.
// rewardsBar – the rewards bar's state (REWARDS_BAR_STATES) or null: no rewards bar.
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
                    <RewardsBar settings={PREVIEW_REWARDS_BAR} cartTotal={REWARDS_BAR_TOTALS[rewardsBar] ?? total} />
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
  // The admin navigation's slot for the prototype settings (rendered by the Frame, outside this component).
  const [prototypeSlot, setPrototypeSlot] = useState(null);
  useEffect(() => setPrototypeSlot(document.getElementById(PROTOTYPE_SLOT_ID)), []);
  const isWide = useMediaQuery(WIDE_LAYOUT_QUERY);
  // `saved` lives in the browser (survives reloads, shared with the storefront part), `settings` is the edited copy.
  const [saved, save, reset] = useFeatureSettings(DEFAULT_SETTINGS);
  const [settings, setSettings] = useState(saved);
  const isDirty =
    JSON.stringify(settings) !== JSON.stringify(saved) || JSON.stringify(sections) !== JSON.stringify(savedSections);
  const [toast, setToast] = useState(null);
  const preview = withDefaultTexts(settings);
  // With Delivery on, Checkout buttons and Totals preview both steps – picked above the preview, or by focusing a
  // field (Checkout buttons: the step that shows that button; Totals: the Delivery step for the Shipping block).
  const twoSteps = (page === 'checkoutButtons' || page === 'total') && settings.enabled;
  const [previewStep, setPreviewStep] = useState('cart');
  // The previews' Discount section, as in production: no code can be applied (Apply shows the error), only
  // Totals' "Show order discount in preview" (not a setting) adds the fixed ORDER10 order discount.
  const [previewDiscount, setPreviewDiscount] = useState(false);
  // Totals' free shipping option (with Delivery on) adds the sample FREE code.
  const [previewFreeShipping, setPreviewFreeShipping] = useState(false);
  const previewDiscounts = {
    codes: [...(previewDiscount ? [PREVIEW_DISCOUNT_CODE] : []), ...(previewFreeShipping ? [FREE_SHIPPING_CODE] : [])],
    onChange: () => {},
    preview: true,
  };
  // The Delivery step preview's state (postal code, chosen method, errors) – here, so the Preview popover can set it.
  const [deliveryState, setDeliveryState] = useState(INITIAL_DELIVERY_STATE);
  // TEMPORARY ("Preview popover"): Design's "Stock error" – the stock error in the cart preview.
  const [previewStockError, setPreviewStockError] = useState(false);
  // TEMPORARY ("Preview popover"): Design's "Terms and conditions checkbox" – the checkbox, checked at first so the
  // checkmark color shows, even without Terms and conditions on; it can be unchecked in the preview.
  const [previewTerms, setPreviewTerms] = useState(false);
  const [previewTermsChecked, setPreviewTermsChecked] = useState(false);
  // Editing Design's Accent color: the quantity stepper looks as while typing in it.
  const [previewStepperFocus, setPreviewStepperFocus] = useState(false);
  // Editing a checkout button's hover color: that button ('primary' | 'secondary') looks as while hovered.
  const [previewButtonHover, setPreviewButtonHover] = useState(null);
  // TEMPORARY ("Preview popover"): Terms and conditions' "Error" – the required consent error (the box unchecked).
  const [previewTermsError, setPreviewTermsError] = useState(false);
  // TEMPORARY ("Preview popover"): Discounts' "Error" – the discount field open with its error.
  const [previewDiscountError, setPreviewDiscountError] = useState(false);
  // TEMPORARY ("Preview popover"): Rewards bar's "Progress" (REWARDS_BAR_STATES).
  const [previewRewardsBar, setPreviewRewardsBar] = useState('inProgress');
  // Leaving a section resets the preview to its default state: preview options set for one section don't carry
  // over to the next (the previews remount too, so their own state – typed codes, open pickers – resets).
  // Editing a setting whose state the preview doesn't show (EDIT_PREVIEW_GROUPS) shows it and puts the preview back
  // afterwards – only what editing changed, so a state set in the popover stays. Going to the next field keeps what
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
  const termsShown = sections.terms || previewTerms;
  // Each group: holds – the preview already shows it; show() – shows it, returns the undo.
  const editPreviewGroups = {
    // Delivery – the step's states.
    postalCodeError: {
      holds: () => Boolean(deliveryState.errors.postalCode),
      show: () => showWhileEditing(setDeliveryState, (current) => deliveryStateFor('postalCodeError', current)),
    },
    // The info box: no postal code yet.
    infoBox: {
      holds: () => !hasPostalCode(deliveryState),
      show: () =>
        showWhileEditing(setDeliveryState, (current) => ({ ...current, postalCode: '', selectedId: null, errors: {} })),
    },
    methodError: {
      holds: () => hasPostalCode(deliveryState) && Boolean(deliveryState.errors.method),
      show: () => showWhileEditing(setDeliveryState, (current) => deliveryStateFor('methodError', current)),
    },
    // Banners' font size: the info box or the error box.
    banner: {
      holds: () => !hasPostalCode(deliveryState) || Boolean(deliveryState.errors.method),
      show: () => editPreviewGroups.infoBox.show(),
    },
    methods: {
      holds: () => withMethods(deliveryState) === deliveryState,
      show: () => showWhileEditing(setDeliveryState, withMethods),
    },
    // The Change link: the pickup method chosen (with its point).
    pickup: {
      holds: () => withMethods(deliveryState) === deliveryState && deliveryState.selectedId === 'pickup',
      show: () =>
        showWhileEditing(setDeliveryState, (current) => ({ ...withMethods(current), selectedId: 'pickup', errors: {} })),
    },
    // Design
    stockError: {
      holds: () => previewStockError,
      show: () => showWhileEditing(setPreviewStockError, true),
    },
    // The Terms and conditions checkbox checked: with T&C on it's there, otherwise Design's popover option.
    checkbox: {
      holds: () => termsShown && previewTermsChecked,
      show: () =>
        all(
          showWhileEditing(setPreviewTerms, (current) => current || !sections.terms),
          showWhileEditing(setPreviewTermsChecked, true),
        ),
    },
    // The accent: the checked checkbox and the quantity stepper as while typing in it.
    accent: {
      holds: () => termsShown && previewTermsChecked && previewStepperFocus,
      show: () => all(editPreviewGroups.checkbox.show(), showWhileEditing(setPreviewStepperFocus, true)),
    },
    // Totals (the field's focus also picks the step: TotalCard's onPreviewStep)
    orderDiscount: {
      holds: () => previewDiscount,
      show: () => showWhileEditing(setPreviewDiscount, true),
    },
    // Shipping value: the Delivery step with no method chosen.
    notSelected: {
      holds: () => !hasPostalCode(deliveryState) || !deliveryState.selectedId,
      show: () => showWhileEditing(setDeliveryState, (current) => ({ ...current, selectedId: null })),
    },
    // As the popover's option: the free shipping code and a method chosen.
    freeShipping: {
      holds: () => previewFreeShipping && withMethods(deliveryState) === deliveryState && Boolean(deliveryState.selectedId),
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
    // Checkout buttons
    primaryHover: {
      holds: () => previewButtonHover === 'primary',
      show: () => showWhileEditing(setPreviewButtonHover, 'primary'),
    },
    secondaryHover: {
      holds: () => previewButtonHover === 'secondary',
      show: () => showWhileEditing(setPreviewButtonHover, 'secondary'),
    },
  };
  const fieldEditing = (key, editing) => {
    const group = EDIT_PREVIEW_GROUPS[key] ?? null;
    const current = editPreview.current;
    if (editing) {
      clearTimeout(current.timer);
      if (group && group === current.group) {
        editPreview.current = { ...current, key, timer: null };
        return;
      }
      // Seen in what's shown already (or a field with no state of its own): it stays, and goes back when this
      // field's editing ends.
      if (!group || editPreviewGroups[group].holds()) {
        editPreview.current = { ...current, key, group: current.undo ? group ?? current.group : group, timer: null };
        return;
      }
      current.undo?.();
      editPreview.current = { key, group, undo: editPreviewGroups[group].show(), timer: null };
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
    setPreviewRewardsBar('inProgress');
  };
  // TEMPORARY: where "Show order discount in preview" is (Preview variant, settings.js). The Preview popover goes
  // into every section's heading ("popover") or above the preview, next to the Cart / Delivery switch
  // ("popoverAbove").
  const [storedPreviewControl] = usePersistentState(PREVIEW_CONTROL_KEY, PREVIEW_CONTROL_DEFAULT);
  const previewControl = previewControlOf(storedPreviewControl);
  // Totals' free shipping shows in the Delivery step's Shipping row, and only with a method chosen (otherwise the
  // row says "Not selected") – so it opens that step and picks a method if none is.
  // The order discount set in Totals' preview options: editing a field no longer hides it.
  const changePreviewDiscount = (checked) => {
    releaseEditPreview();
    setPreviewDiscount(checked);
  };
  const showTotalsFreeShipping = (checked) => {
    setPreviewFreeShipping(checked);
    if (!checked) return;
    setPreviewStep('delivery');
    setDeliveryState((current) => (current.selectedId ? current : deliveryStateFor('selected', current)));
  };
  // The popover shows only the states the open section's settings affect: Delivery – a chosen method and the errors; Design – the stock error (error color) and the Terms and
  // conditions checkbox (accent, checkmark color); Totals – the order discount and free shipping.
  // Discounts – the field's error and the order discount; Rewards bar – its progress; Terms and conditions – the
  // required consent error. The offer placements and Checkout buttons have none: all they set shows in the preview.
  const hasPreviewOptions = !['checkoutButtons', ...OFFER_PAGES, ...PLACEHOLDER_PAGES].includes(page);
  const previewPopover = hasPreviewOptions && (
    <PreviewPopover>
      {page === 'discounts' ? (
        <BlockStack gap="200">
          <Checkbox label="Discount code error" checked={previewDiscountError} onChange={setPreviewDiscountError} />
          <Checkbox label="Order discount" checked={previewDiscount} onChange={setPreviewDiscount} />
        </BlockStack>
      ) : page === 'rewardsBar' ? (
        <ChoiceList
          title="Progress"
          choices={REWARDS_BAR_STATES}
          selected={[previewRewardsBar]}
          onChange={([value]) => setPreviewRewardsBar(value)}
        />
      ) : page === 'terms' ? (
        <Checkbox
          label="Consent error"
          checked={previewTermsError}
          onChange={(checked) => {
            setPreviewTermsError(checked);
            if (checked) setPreviewTermsChecked(false);
          }}
        />
      ) : page === 'design' ? (
        <BlockStack gap="200">
          <Checkbox
            label="Stock error"
            checked={previewStockError}
            onChange={(checked) => {
              releaseEditPreview();
              setPreviewStockError(checked);
            }}
          />
          {/* A feature that's on already shows in the preview – no option for it. */}
          {!sections.terms && (
            <Checkbox
              label="Terms and conditions checkbox"
              checked={previewTerms}
              onChange={(checked) => {
                releaseEditPreview();
                setPreviewTerms(checked);
                // Checked, so the checkmark color shows; it can be unchecked in the preview.
                setPreviewTermsChecked(checked);
              }}
            />
          )}
        </BlockStack>
      ) : page === 'delivery' ? (
        <ChoiceList
          title="Delivery"
          choices={DELIVERY_PREVIEW_STATES}
          selected={[deliveryPreviewStateOf(deliveryState)]}
          onChange={([value]) => {
            releaseEditPreview();
            setDeliveryState((current) => deliveryStateFor(value, current));
          }}
        />
      ) : (
        // Totals: the order discount and, with Delivery on, free shipping (the Shipping row in the Delivery step).
        <BlockStack gap="200">
          <Checkbox label="Order discount" checked={previewDiscount} onChange={changePreviewDiscount} />
          {settings.enabled && (
            <Checkbox
              label="Free shipping"
              checked={previewFreeShipping}
              onChange={(checked) => {
                releaseEditPreview();
                showTotalsFreeShipping(checked);
              }}
            />
          )}
        </BlockStack>
      )}
    </PreviewPopover>
  );
  const previewAction = previewControl === 'popover' ? previewPopover : null;
  const aboveVariant = previewControl === 'popoverAbove';
  const popoverAbove = aboveVariant && hasPreviewOptions;
  // The Cart / Delivery switch centered; with the Preview popover above the preview, the switch on the left and
  // the popover on the right (Checkout buttons, without the popover: the switch still on the left).
  const stepSwitch = (twoSteps || popoverAbove) && (
    <Box paddingBlock="300" paddingInline="400">
      <InlineStack align={!aboveVariant ? 'center' : !twoSteps ? 'end' : popoverAbove ? 'space-between' : 'start'} gap="200">
        {twoSteps && (
          <ButtonGroup variant="segmented">
            <Button pressed={previewStep === 'cart'} onClick={() => setPreviewStep('cart')}>
              Cart
            </Button>
            <Button pressed={previewStep === 'delivery'} onClick={() => setPreviewStep('delivery')}>
              Delivery
            </Button>
          </ButtonGroup>
        )}
        {popoverAbove && previewPopover}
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
      {prototypeSlot && createPortal(<PrototypeSettings />, prototypeSlot)}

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
                    previewAction={previewAction}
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
                    previewAction={previewAction}
                    onFieldEditing={fieldEditing}
                  />
                )}
                {SECTION_PAGES[page] && (
                  <SectionCard
                    key={`card-${page}`}
                    title={SECTION_PAGES[page].title}
                    {...(OFFER_PAGES.includes(page)
                      ? { offers: { count: sections[page] ? 1 : 0, noOffersText: SECTION_PAGES[page].noOffersText } }
                      : page in SECTIONS_DEFAULT && {
                          enabled: sections[page],
                          onToggle: () => setSections({ ...sections, [page]: !sections[page] }),
                        })}
                    previewAction={previewAction}
                  >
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
                    previewDiscount={previewDiscount}
                    onPreviewDiscountChange={changePreviewDiscount}
                    previewAction={previewAction}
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
                    discounts={previewDiscounts}
                    state={deliveryState}
                    onStateChange={setDeliveryState}
                    buttonHover={previewButtonHover}
                  />
                ) : (
                  <CartPreview
                    key={page}
                    settings={preview}
                    header={stepSwitch}
                    // Discounts' "Error" opens the field with its error.
                    discounts={
                      sections.discounts || page === 'discounts'
                        ? { ...previewDiscounts, error: page === 'discounts' ? previewDiscountError : undefined }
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
                          }
                        : undefined
                    }
                    // Offer placements: with an active offer, and always on their own section.
                    offers={{
                      lineItem: sections.lineItem || page === 'lineItem',
                      freeGift: sections.freeGift || page === 'freeGift',
                      cartBlock: sections.cartBlock || page === 'cartBlock',
                    }}
                    rewardsBar={sections.rewardsBar || page === 'rewardsBar' ? previewRewardsBar : null}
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

// TEMPORARY – not part of the design: prototype settings in the (otherwise empty) admin navigation, to compare
// variants. Not shown below 768px, where Polaris hides the navigation.
// Shown on every page (the Preview variants reach every section) – SlideCartSettings renders it into the
// navigation's slot.
const PROTOTYPE_SLOT_ID = 'prototype-navigation';

function PrototypeSettings() {
  const [previewControl, setPreviewControl] = usePersistentState(PREVIEW_CONTROL_KEY, PREVIEW_CONTROL_DEFAULT);
  return (
    <Box padding="400">
      <BlockStack gap="400">
        <Select
          label="Preview"
          options={PREVIEW_CONTROL_VARIANTS}
          // A variant removed meanwhile (still saved in the browser) shows as the default, as in TotalCard.
          value={previewControlOf(previewControl)}
          onChange={setPreviewControl}
        />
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
