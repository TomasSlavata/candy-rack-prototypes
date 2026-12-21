// Delivery step of the slide cart (Figma "CR - Slide Cart - UXD-187", pages 36.3 and 37.1):
// the customer picks a shipping method in the cart before checkout.
// Default settings shared by the admin part (edits them) and the storefront part (reads them).

import { DEFAULT_SETTINGS as REWARDS_BAR_DEFAULTS } from '../reward-bar-tiers/settings.js';

// The rewards bar's settings without its on/off (that's with the other sections, SECTIONS_KEY in the admin).
const { enabled: _rewardsBarEnabled, ...REWARDS_BAR_SETTINGS } = REWARDS_BAR_DEFAULTS;

export const CURRENCY = 'USD';

export const DEFAULT_SETTINGS = {
  enabled: true,
  // Top bar
  topBarTitle: 'Delivery',
  // Country and postal code – one font size for both labels and the error (as Terms and conditions: Text and
  // Error message).
  countryLabel: 'Country',
  postalCodeLabel: 'Postal code',
  postalCodeError: 'Enter a valid postal code',
  fieldFontSize: 14,
  // Shipping method
  shippingMethodTitle: 'Shipping method',
  shippingMethodTitleSize: 16,
  shippingMethodError: 'Select a shipping method.',
  // Banner
  bannerText: 'Enter your postal code to see available shipping methods and pickup points.',
  bannerFontSize: 14,
  // Shipping option
  // Grouped variant: under the chosen method, opens all methods again.
  selectDifferentLabel: 'Select different shipping method',
  selectDifferentFontSize: 14,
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

  // Discounts (slide cart section "Discounts", as in production, slide-cart-settings?tab=discountCodes) – on/off
  // is with the other sections (SECTIONS_KEY in the admin). Button colors: the prototype's dark (production's
  // default is 2B2A2C).
  discountCollapsible: true, // off: no title, the field always shows
  discountTitle: 'Discount',
  discountTitleFontSize: 14,
  // Text input
  discountPlaceholder: 'Discount code',
  discountErrorMessage: "Discount code can't be applied",
  discountErrorFontSize: 14,
  // Button
  discountButtonLabel: 'Apply',
  discountButtonFontSize: 14,
  discountButtonBg: '282A2C',
  discountButtonBgHover: '4A4E52',
  discountButtonText: 'FFFFFF',
  discountButtonTextHover: 'FFFFFF',
  discountButtonBorder: false,
  discountButtonBorderWidth: 1,
  discountButtonBorderColor: '282A2C',
  discountButtonBorderHover: '282A2C',
  // Tag
  discountTagFontSize: 14,

  // Terms and conditions – only the settings whose state the preview shows (as in production).
  termsRequiredConsent: true,
  termsErrorMessage: 'You must agree to the terms and conditions',
  // Rewards bar (the reward bar tiers prototype's settings and section, RewardBarCard) – its on/off is with the
  // other sections without settings (SECTIONS_KEY in the admin). Two tiers, so "reward reached" differs from "all
  // rewards reached" in the preview.
  rewardsBar: {
    ...REWARDS_BAR_SETTINGS,
    tiers: [
      { id: 'tier-1', rewardType: 'freeShipping', minimumAmount: '50.00' },
      { id: 'tier-2', rewardType: 'orderDiscount', minimumAmount: '100.00' },
    ],
  },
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
  selectDifferentLabel: 40,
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
  discountTitle: 30,
  discountPlaceholder: 30,
  discountErrorMessage: 80,
  discountButtonLabel: 16,
  termsErrorMessage: 80,
};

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
// Discounts and Terms and conditions font sizes (production FIELD_CONFIGS); Discounts › Button: 12–34.
export const SMALL_FONT_SIZE = { min: 10, max: 20, step: 1 };
export const DISCOUNT_BUTTON_FONT_SIZE = { min: 12, max: 34, step: 1 };

// Button labels can show the estimated total: "Pay {{total}}" → "Pay $102.99" (on the cart step without
// shipping, on the Delivery step with it). One variable for both – a proposal for the product and dev team.
export const TOTAL_VARIABLE = '{{total}}';
