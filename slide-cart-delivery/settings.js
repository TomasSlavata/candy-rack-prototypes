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
  // Primary button of the Delivery step (its look comes from Checkout buttons)
  buttonLabel: 'Checkout',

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
  // Primary button. With Delivery on, the action is always "Go to Delivery step" (the others are disabled).
  primaryAction: 'checkout', // 'checkout' | 'cartPage' – only with Delivery off
  // The cart step's button label: null until the merchant edits it – the field then shows the default for the
  // Delivery state as its value (checkoutButtonDefault); '' after they clear it (the default as placeholder).
  checkoutButtonLabel: null,
  // Checkout buttons variant "Separate buttons" only: the cart step's own button with Delivery on (the checkout
  // button then shows on the Delivery step with checkoutButtonLabel).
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
  buttonLabel: 30,
  checkoutButtonLabel: 30,
  deliveryButtonLabel: 30,
  totalTitle: 30,
  subtotalTitle: 30,
  savingsTitle: 30,
  secondaryLabel: 30,
};

// TEMPORARY: how Delivery changes the Checkout buttons settings, until one is picked – the switch is in the
// admin navigation (admin-slide-cart/main.jsx). Read by the admin and the storefront.
//   'radio'       – the unavailable actions aren't shown (as elsewhere in Candy Rack): the primary button has a
//                   single "Go to Delivery step" radio button, the secondary one no "Go to cart page"
//   'allDisabled' – all actions shown, the unavailable ones disabled (primary and secondary)
//   'noAction'    – the primary button has no Button action at all; the secondary one as with 'radio'
//   'separate'    – two buttons (meeting with the dev team): the checkout button keeps its settings and with
//                   Delivery on shows on the Delivery step; the cart step gets its own "Continue to delivery"
//                   button. Both labels are in Checkout buttons, both share the primary button's look.
export const ACTIONS_VARIANT_KEY = 'slide-cart-delivery:actions-variant';
// The variant a new tester of the prototype starts with – first in the list.
export const ACTIONS_VARIANT_DEFAULT = 'separate';
export const ACTIONS_VARIANTS = [
  { label: 'Separate buttons', value: 'separate' },
  { label: 'Single radio button', value: 'radio' },
  { label: 'All actions', value: 'allDisabled' },
  { label: 'No Button action', value: 'noAction' },
];

// TEMPORARY – not part of the design: where the admin keeps the Shipping row's texts (Shipping title, Shipping
// value, Free shipping value), picked in the admin navigation, until the team picks one:
//   delivery – A: Delivery › Total section
//   total    – B: the Totals page, a Shipping block between Subtotal and discounts and Savings (the rows' order)
export const SHIPPING_SETTINGS_KEY = 'slide-cart-delivery:shipping-settings';
// The variant a new tester of the prototype starts with – first in the list.
export const SHIPPING_SETTINGS_DEFAULT = 'total';
export const SHIPPING_SETTINGS_VARIANTS = [
  { label: 'In Totals', value: 'total' },
  { label: 'In Delivery', value: 'delivery' },
];

// TEMPORARY – not part of the design: where Totals has "Show order discount in preview", picked in the admin
// navigation, until the team picks one:
//   band    – 1: a grey Preview band at the bottom of the card (as in production)
//   section – 2: a grey Preview band right in the Subtotal and discounts section
//   icon    – 3: an icon button on the right of the Subtotal and discounts heading, with a tooltip
//   box     – 4: the checkbox in a grey box (inside the section's padding) at the bottom of Subtotal and discounts
//   button  – 5: a button (secondary) with an eye icon and its label at the bottom of Subtotal and discounts
//   tertiary – 6: the same as a tertiary button (no border)
//   boxTertiary – 7: the tertiary button in the grey box of variant 4
//   boxTop – 8: the grey box of variant 4 at the top, under the Totals heading (the discount shows Savings too)
//   boxTopTertiary – 9: the grey box of variant 7 at the top, under the Totals heading
export const PREVIEW_CONTROL_KEY = 'slide-cart-delivery:preview-control';
// The variant a new tester of the prototype starts with – first in the list.
export const PREVIEW_CONTROL_DEFAULT = 'band';
export const PREVIEW_CONTROL_VARIANTS = [
  { label: 'Band at the bottom', value: 'band' },
  { label: 'Band in Subtotal', value: 'section' },
  { label: 'Icon button', value: 'icon' },
  { label: 'Box in Subtotal', value: 'box' },
  { label: 'Button in Subtotal', value: 'button' },
  { label: 'Tertiary button in Subtotal', value: 'tertiary' },
  { label: 'Tertiary button in box', value: 'boxTertiary' },
  { label: 'Box at the top', value: 'boxTop' },
  { label: 'Tertiary button in box at the top', value: 'boxTopTertiary' },
];

// The checkout button label default. In the first three variants it's the cart step's button and follows
// Delivery while the merchant hasn't written their own (not edited, or cleared): "Checkout", or "Continue to
// delivery" with Delivery on. Proposal for the dev team: merchants whose default "Checkout" is already saved
// should count as not changed too (not done in the prototype – it would clear the field while someone types
// "Checkout"). With "Separate buttons" it's always "Checkout" – the cart step has its own button.
export const checkoutButtonDefault = (settings, actionsVariant) =>
  settings.enabled && actionsVariant !== 'separate' ? 'Continue to delivery' : 'Checkout';

// As in production: a text setting left empty shows its default as the field's placeholder, and the default
// is what the slide cart shows – so no label, title or button is ever empty. For the storefront and previews.
// Also resolves the Checkout buttons variant, so the parts only read:
//   cartButtonLabel  – the cart step's primary button
//   buttonLabel      – the Delivery step's primary button
export function withDefaultTexts(settings, actionsVariant) {
  const filled = { ...settings };
  for (const key of Object.keys(MAX_LENGTH)) {
    if (typeof filled[key] !== 'string' || filled[key].trim() === '') filled[key] = DEFAULT_SETTINGS[key];
  }
  filled.checkoutButtonLabel = settings.checkoutButtonLabel?.trim()
    ? settings.checkoutButtonLabel
    : checkoutButtonDefault(settings, actionsVariant);
  const separate = actionsVariant === 'separate';
  filled.cartButtonLabel = separate && settings.enabled ? filled.deliveryButtonLabel : filled.checkoutButtonLabel;
  if (separate) filled.buttonLabel = filled.checkoutButtonLabel;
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
