import './design.css';

// The slide cart's Design settings (settings.js) as CSS variables for the element that holds the slide cart –
// in the storefront and in the admin previews. Storefront tokens set inside the cart win over :root.
//   Corner radius: steps of 20%, each kind of element has its own radius per step (Figma "10.0 Corner Radius").
const FULL = '99999px';
const CORNER_RADIUS = {
  //   thumbnail, card, input, button, icon button, badge, tag, checkbox, progress bar
  0: ['0px', '0px', '0px', '0px', '0px', '0px', '0px', '0px', '0px'],
  20: ['4px', '8px', '4px', '4px', '4px', '4px', '4px', '2px', '4px'],
  40: ['8px', '12px', '8px', '8px', '8px', '6px', '6px', '4px', '6px'],
  60: ['8px', '16px', '12px', '12px', '12px', '8px', '10px', '4px', '8px'],
  80: ['8px', '16px', '16px', '16px', '14px', '10px', '12px', '4px', '10px'],
  100: ['8px', '16px', FULL, FULL, FULL, FULL, FULL, '4px', FULL],
};
const CORNER_TOKENS = [
  '--sf-corner-thumbnail',
  '--sf-corner-card',
  '--sf-corner-input',
  '--sf-corner-button',
  '--sf-corner-icon-button',
  '--sf-corner-badge',
  '--sf-corner-tag',
  '--sf-corner-checkbox',
  '--sf-corner-progress',
];

// A setting's color at an opacity, as Figma's primitive tokens ("Text/70" = the text color at 70%).
const withOpacity = (hex, percent) => {
  const [r, g, b] = [0, 2, 4].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${percent / 100})`;
};

// Colors from the Design settings, as Figma's variables derive them (Semantic tokens → Primitive tokens).
// Set on the cart itself: tokens.css computes its colors once for the page, so the derived ones are
// recomputed here from the merchant's colors.
function designColors({
  backgroundColor: bg,
  textColor: text,
  errorColor: error,
  customAccent,
  accentColor,
  checkmarkColor,
  customInputBackground,
  inputBackgroundColor,
}) {
  const accent = `#${customAccent ? accentColor : text}`;
  return {
    '--sf-color-bg': `#${bg}`, // Bg/Surface-Default = Background/100
    '--sf-color-text': `#${text}`, // Text/Default = Text/100
    '--sf-color-text-muted': withOpacity(text, 70), // Text/Secondary
    '--sf-color-text-disabled': withOpacity(text, 40), // Text/Disabled
    '--sf-color-icon': withOpacity(text, 70), // Icon/Default
    '--sf-color-icon-hover': `#${text}`, // Icon/Hover
    '--sf-color-icon-disabled': withOpacity(text, 20), // Icon/Disabled
    '--sf-color-border': withOpacity(text, 13), // Border/Default
    '--sf-color-input-border': withOpacity(text, 40), // Input/Border-Default
    '--sf-color-input-border-active': `#${text}`, // Input/Border-Hover
    '--sf-color-input-border-focus': accent, // typing: the accent (by default the text color, Input/Border-Hover)
    '--sf-color-stepper-hover': withOpacity(text, 5), // Stepper/Hover
    '--sf-color-stepper-active': withOpacity(text, 13), // Stepper/Active
    '--sf-color-critical': `#${error}`, // Text/Critical, Input/Border-Error = Error Message/100
    '--sf-color-critical-bg': withOpacity(error, 5), // Input/Bg-Error = Error Message/5
    // New settings for the Delivery step – no variables in Figma yet.
    '--sf-color-radio': accent,
    '--sf-color-radio-icon': `#${checkmarkColor}`,
    '--sf-color-input-bg': customInputBackground ? `#${inputBackgroundColor}` : 'transparent',
    // TEMPORARY – no variable in Figma yet (new Delivery designs, drafts): derived like their nearest
    // variables until Figma has them (see slide-cart-delivery/TODO.md).
    '--sf-color-option-border': withOpacity(text, 20), // as Border/Secondary
    '--sf-color-option-selected': customAccent ? accent : withOpacity(text, 40), // as Input/Border-Default
    '--sf-color-bg-subtle': withOpacity(text, 5), // as Bg/Thumbnail
    '--sf-color-skeleton': withOpacity(text, 10), // as Bg/Tag
    '--sf-color-bg-tag': withOpacity(text, 10), // Bg/Tag
  };
}

// Only the Corner radius setting – e.g. for the demo store around the cart, so it matches the cart.
export function cornerStyle(settings) {
  const radius = CORNER_RADIUS[settings.cornerRadius] ?? CORNER_RADIUS[60];
  return Object.fromEntries(CORNER_TOKENS.map((token, index) => [token, radius[index]]));
}

export function designStyle(settings) {
  return {
    ...cornerStyle(settings),
    ...designColors(settings),
    '--design-footer-bg': `#${settings.footerBackground}`,
    // Delivery › Shipping option › Background color.
    '--sf-color-option-bg': `#${settings.optionBackground}`,
    '--design-footer-divider': settings.footerDivider ? 'var(--sf-color-border)' : 'transparent',
  };
}
