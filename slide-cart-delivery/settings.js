// Delivery step of the slide cart (Figma "CR - Slide Cart - UXD-187", pages 36.3 and 37.1):
// the customer picks a shipping method in the cart before checkout.
// Default settings shared by the admin part (edits them) and the storefront part (reads them).

export const CURRENCY = 'USD';

export const DEFAULT_SETTINGS = {
  enabled: true,
  // Top bar
  topBarTitle: 'Delivery',
  // Country
  countryLabel: 'Country',
  // Postal code
  postalCodeLabel: 'Postal code',
  postalCodeError: 'Enter a valid postal code',
  // Shipping method
  shippingMethodTitle: 'Shipping method',
  shippingMethodTitleSize: 16,
  shippingMethodError: 'Select a shipping method.',
  // Banner
  bannerText: 'Enter your postal code to see available shipping methods and pickup points.',
  bannerFontSize: 14,
  // Shipping option
  optionBackground: 'FFFFFF', // the shipping method cards
  methodNameFontSize: 14,
  descriptionFontSize: 14,
  // Change link
  changeLinkLabel: 'Change',
  changeLinkFontSize: 14,
  changeLinkColor: '282A2C',
  // Total
  shippingTitle: 'Shipping',
  shippingValue: 'Not selected',
  // In place of a shipping price that a free shipping code takes off (method cards and the summary)
  freeShippingValue: 'FREE',

  // Design (slide cart section "Design", Figma 15192:26699) – the whole slide cart (design.js).
  cartWidth: 480, // px, desktop
  backgroundColor: 'FFFFFF',
  textColor: '282A2C',
  errorColor: 'BE1414',
  // Design › Custom accent color: checked checkboxes and radio buttons, a selected shipping method card and the
  // border of a field being typed in. Off: they follow the text color, as today (a selected card: text color 40%).
  customAccent: false,
  accentColor: '282A2C',
  // Design › Checkmark color: the checkmark on the accent (the dot in the "Dot" radio variant). Also for the Terms
  // and conditions checkbox (not in the prototype).
  checkmarkColor: 'FFFFFF',
  cornerRadius: 60, // %, in steps of 20 (Figma "10.0 Corner Radius"); 60 is the look of the Delivery designs
  // Design › Inputs › Custom background color: text inputs, selects, the quantity stepper, the postal code
  // suggestions and an unchecked radio button. On by default (white). Off: no fill of their own, whatever is behind
  // shows (as production today). The rest of the components it applies to: TODO.md.
  customInputBackground: true,
  inputBackgroundColor: 'FFFFFF',
  footerBackground: 'FFFFFF',
  footerDivider: true,
  customCss: '', // not applied in the prototype

  // Totals (slide cart section "Total" in production, slide-cart-settings?tab=total; renamed "Totals") – no longer turned on and
  // off as a whole: each row can be shown or hidden. Subtotal and discounts and Savings show only with a discount.
  showTotal: true,
  totalTitle: 'Estimated total',
  totalFontSize: 16,
  showSubtotal: true,
  subtotalTitle: 'Subtotal',
  subtotalFontSize: 14,
  showSavings: true,
  savingsTitle: 'Savings',
  savingsFontSize: 14,

  // Checkout buttons (slide cart section "Checkout buttons", as in production) – the buttons of the cart step;
  // their look also applies to the Delivery step's buttons.
  // Primary button – two buttons with Delivery on (from the meeting with the dev team): the checkout button keeps
  // its settings and shows on the Delivery step; the cart step gets its own "Continue to delivery" button. Both
  // labels are in Checkout buttons, both share the primary button's look.
  primaryAction: 'checkout', // 'checkout' | 'cartPage' – only with Delivery off (no Button action with it on)
  // The checkout button: in the cart with Delivery off, on the Delivery step with it on.
  checkoutButtonLabel: 'Checkout',
  // The cart step's own button with Delivery on, opening the Delivery step.
  deliveryButtonLabel: 'Continue to delivery',
  primaryFontSize: 16,
  primaryBg: '282A2C',
  primaryBgHover: '4A4E52',
  primaryText: 'FFFFFF',
  primaryTextHover: 'FFFFFF',
  primaryBorder: false,
  primaryBorderWidth: 1,
  primaryBorderColor: 'A9AAAB',
  primaryBorderHover: '282A2C',
  // Secondary button – on the cart step and the Delivery step. "Go to cart page" is disabled with Delivery on.
  secondaryShow: false,
  secondaryStyle: 'button', // 'button' | 'link'
  secondaryAction: 'stay', // 'stay' (closes the cart) | 'cartPage' | 'link'
  secondaryUrl: '',
  secondaryLabel: 'Continue shopping',
  secondaryBg: 'FFFFFF',
  secondaryBgHover: 'FFFFFF',
  secondaryText: '282A2C',
  secondaryTextHover: '282A2C',
  secondaryBorder: true,
  secondaryBorderWidth: 1,
  secondaryBorderColor: 'A9AAAB',
  secondaryBorderHover: '282A2C',
};

// Max lengths of the texts (Figma character counters).
export const MAX_LENGTH = {
  topBarTitle: 20,
  countryLabel: 30,
  postalCodeLabel: 30,
  postalCodeError: 80,
  shippingMethodTitle: 30,
  shippingMethodError: 200,
  bannerText: 200,
  changeLinkLabel: 30,
  shippingTitle: 30,
  shippingValue: 30,
  freeShippingValue: 20,
  checkoutButtonLabel: 30,
  deliveryButtonLabel: 30,
  totalTitle: 30,
  subtotalTitle: 30,
  savingsTitle: 30,
  secondaryLabel: 30,
};

// TEMPORARY – not part of the design: where Totals has "Show order discount in preview", picked in the admin
// navigation, until the team picks one:
//   band           – the grey Preview band at the bottom of the card (the current design, as in production)
//   icon           – an icon button on the right of the Totals heading, with a tooltip
//   iconSecondary  – the same as a secondary button (with a border)
//   popover        – a "Preview" button with a disclosure on the right of every section's heading (not just
//                    Totals), opening a popover with the checkbox (room for more preview options later)
//   popoverAbove   – the same "Preview" button above the preview, next to the Cart / Delivery switch
//   boxTop         – the checkbox in a grey box under the Totals heading
//   boxTopTertiary – a tertiary button with an eye icon in that grey box
// At the top, as the order discount also shows Savings, not just Subtotal and discounts.
export const PREVIEW_CONTROL_KEY = 'slide-cart-delivery:preview-control';
// The variant a new tester of the prototype starts with – first in the list.
export const PREVIEW_CONTROL_DEFAULT = 'band';
export const PREVIEW_CONTROL_VARIANTS = [
  { label: 'Current design', value: 'band' },
  { label: 'Icon button', value: 'icon' },
  { label: 'Secondary icon button', value: 'iconSecondary' },
  { label: 'Preview popover in every section', value: 'popover' },
  { label: 'Preview popover above the preview', value: 'popoverAbove' },
  { label: 'Box at the top', value: 'boxTop' },
  { label: 'Tertiary button in box at the top', value: 'boxTopTertiary' },
];

// The Preview variant to show: a variant removed meanwhile (still saved in the browser) falls back to the default.
export const previewControlOf = (stored) =>
  PREVIEW_CONTROL_VARIANTS.some((variant) => variant.value === stored) ? stored : PREVIEW_CONTROL_DEFAULT;

// As in production: a text setting left empty shows its default as the field's placeholder, and the default
// is what the slide cart shows – so no label, title or button is ever empty. For the storefront and previews.
// Also resolves the two primary buttons, so the parts only read:
//   cartButtonLabel  – the cart step's primary button ("Continue to delivery" with Delivery on, else the checkout
//                      button)
//   buttonLabel      – the Delivery step's primary button (the checkout button)
export function withDefaultTexts(settings) {
  const filled = { ...settings };
  for (const key of Object.keys(MAX_LENGTH)) {
    if (typeof filled[key] !== 'string' || filled[key].trim() === '') filled[key] = DEFAULT_SETTINGS[key];
  }
  filled.cartButtonLabel = settings.enabled ? filled.deliveryButtonLabel : filled.checkoutButtonLabel;
  filled.buttonLabel = filled.checkoutButtonLabel;
  return filled;
}

// The Total settings for the cart step (SlideCart `totals`).
export const cartTotals = (settings) => ({
  showTotal: settings.showTotal,
  totalSize: settings.totalFontSize,
  showSubtotal: settings.showSubtotal,
  subtotalLabel: settings.subtotalTitle,
  subtotalSize: settings.subtotalFontSize,
  showSavings: settings.showSavings,
  savingsLabel: settings.savingsTitle,
  savingsSize: settings.savingsFontSize,
});

// Design sliders (the cart width range isn't in the design).
export const CART_WIDTH = { min: 360, max: 600, step: 10 };
export const CORNER_RADIUS = { min: 0, max: 100, step: 20 };

// Border width sliders of the checkout buttons (the range isn't in the design).
export const BORDER_WIDTH = { min: 1, max: 4, step: 1 };

// Font size sliders – the range isn't in the design, same as the rewards bar.
export const FONT_SIZE = { min: 10, max: 24, step: 1 };

// Button labels can show the estimated total: "Pay {{total}}" → "Pay $102.99" (on the cart step without
// shipping, on the Delivery step with it). One variable for both – a proposal for the product and dev team.
export const TOTAL_VARIABLE = '{{total}}';
