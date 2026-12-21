// The Discounts settings (settings.js, discount… keys) as the Discount section's props (DiscountSection in
// SlideCart.jsx) – in the storefront and in the admin previews (cart step and Delivery step). Texts come in
// already resolved (withDefaultTexts), so an empty one shows its default.
export function discountSectionProps(settings) {
  const color = (key) => `#${settings[key]}`;
  return {
    collapsible: settings.discountCollapsible,
    title: settings.discountTitle,
    placeholder: settings.discountPlaceholder,
    buttonLabel: settings.discountButtonLabel,
    errorMessage: settings.discountErrorMessage,
    style: {
      '--discount-title-size': `${settings.discountTitleFontSize}px`,
      '--discount-error-size': `${settings.discountErrorFontSize}px`,
      '--discount-tag-size': `${settings.discountTagFontSize}px`,
      '--discount-button-size': `${settings.discountButtonFontSize}px`,
      '--discount-button-bg': color('discountButtonBg'),
      '--discount-button-bg-hover': color('discountButtonBgHover'),
      '--discount-button-text': color('discountButtonText'),
      '--discount-button-text-hover': color('discountButtonTextHover'),
      '--discount-button-border-width': settings.discountButtonBorder ? `${settings.discountButtonBorderWidth}px` : '0px',
      '--discount-button-border': color('discountButtonBorderColor'),
      '--discount-button-border-hover': color('discountButtonBorderHover'),
    },
  };
}
