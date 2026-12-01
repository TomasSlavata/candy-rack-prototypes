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
  // Primary button
  buttonLabel: 'Continue to checkout',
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
};

// Font size sliders – the range isn't in the design, same as the rewards bar.
export const FONT_SIZE = { min: 10, max: 24, step: 1 };

// The button label can show the estimated total: "Pay {{total}}" → "Pay $102.99".
export const TOTAL_VARIABLE = '{{total}}';
