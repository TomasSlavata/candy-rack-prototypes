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
  methodNameFontSize: 14,
  descriptionFontSize: 14,
  // Change link
  changeLinkLabel: 'Change',
  changeLinkFontSize: 14,
  changeLinkColor: '282A2C',
  // Total
  shippingTitle: 'Shipping',
  shippingValue: 'Not selected',
  // Primary button of the Delivery step (its look comes from Checkout buttons)
  buttonLabel: 'Continue to checkout',

  // Design (slide cart section "Design", Figma 15192:26699) – the whole slide cart (design.js).
  cartWidth: 480, // px, desktop
  backgroundColor: 'FFFFFF',
  textColor: '282A2C',
  errorColor: 'BE1414',
  cornerRadius: 60, // %, in steps of 20 (Figma "10.0 Corner Radius"); 60 is the look of the Delivery designs
  footerBackground: 'FFFFFF',
  footerDivider: true,
  customCss: '', // not applied in the prototype

  // Checkout buttons (slide cart section "Checkout buttons", as in production) – the buttons of the cart step;
  // their look also applies to the Delivery step's buttons.
  // Primary button. With Delivery on, the action is always "Go to Delivery step" (the others are disabled).
  primaryAction: 'checkout', // 'checkout' | 'cartPage' – only with Delivery off
  // The cart step's button label: null until the merchant edits it – the field then shows the default for the
  // Delivery state as its value (checkoutButtonDefault); '' after they clear it (the default as placeholder).
  checkoutButtonLabel: null,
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
  shippingMethodError: 80,
  bannerText: 200,
  changeLinkLabel: 30,
  shippingTitle: 30,
  shippingValue: 30,
  buttonLabel: 30,
  checkoutButtonLabel: 30,
  secondaryLabel: 30,
};

// The cart step's button label follows Delivery while the merchant hasn't written their own (not edited, or
// cleared): "Checkout", or "Continue to delivery" with Delivery on. Proposal for the dev team: merchants whose
// default "Checkout" is already saved should count as not changed too (not done in the prototype – it would
// clear the field while someone types "Checkout").
export const checkoutButtonDefault = (settings) => (settings.enabled ? 'Continue to delivery' : 'Checkout');

// As in production: a text setting left empty shows its default as the field's placeholder, and the default
// is what the slide cart shows – so no label, title or button is ever empty. For the storefront and previews.
export function withDefaultTexts(settings) {
  const filled = { ...settings };
  for (const key of Object.keys(MAX_LENGTH)) {
    if (typeof filled[key] !== 'string' || filled[key].trim() === '') filled[key] = DEFAULT_SETTINGS[key];
  }
  filled.checkoutButtonLabel = settings.checkoutButtonLabel?.trim() ? settings.checkoutButtonLabel : checkoutButtonDefault(settings);
  return filled;
}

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
