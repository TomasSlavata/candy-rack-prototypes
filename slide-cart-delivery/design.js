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

export function designStyle(settings) {
  const radius = CORNER_RADIUS[settings.cornerRadius] ?? CORNER_RADIUS[60];
  return {
    ...Object.fromEntries(CORNER_TOKENS.map((token, index) => [token, radius[index]])),
    '--sf-color-bg': `#${settings.backgroundColor}`,
    '--sf-color-text': `#${settings.textColor}`,
    '--sf-color-critical': `#${settings.errorColor}`,
    '--design-footer-bg': `#${settings.footerBackground}`,
    '--design-footer-divider': settings.footerDivider ? 'var(--sf-color-border)' : 'transparent',
  };
}
