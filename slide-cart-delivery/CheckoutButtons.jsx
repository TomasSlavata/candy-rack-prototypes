import spinnerIcon from '../shared/storefront/images/spinner.svg';
import './CheckoutButtons.css';

// The checkout buttons of the slide cart (settings section "Checkout buttons"): the primary button and, if on,
// the secondary one – as a button or a text link. The same look on the cart step and the Delivery step,
// only the primary label and both actions differ (the parent decides them).
//   settings  – the feature settings (primary… / secondary… keys, see settings.js)
//   label     – the primary button's label, with {{total}} already filled in
//   loading   – the primary button waits (Figma "Primary Large Button", state Loading): a spinner, no clicks
export function CheckoutButtons({ settings, label, loading = false, onPrimary, onSecondary }) {
  // The merchant's colors and sizes as CSS variables (CheckoutButtons.css).
  const style = {
    '--cb-primary-size': `${settings.primaryFontSize}px`,
    '--cb-primary-bg': `#${settings.primaryBg}`,
    '--cb-primary-bg-hover': `#${settings.primaryBgHover}`,
    '--cb-primary-text': `#${settings.primaryText}`,
    '--cb-primary-text-hover': `#${settings.primaryTextHover}`,
    '--cb-primary-border-width': settings.primaryBorder ? `${settings.primaryBorderWidth}px` : '0px',
    '--cb-primary-border': `#${settings.primaryBorderColor}`,
    '--cb-primary-border-hover': `#${settings.primaryBorderHover}`,
    '--cb-secondary-bg': `#${settings.secondaryBg}`,
    '--cb-secondary-bg-hover': `#${settings.secondaryBgHover}`,
    '--cb-secondary-text': `#${settings.secondaryText}`,
    '--cb-secondary-text-hover': `#${settings.secondaryTextHover}`,
    '--cb-secondary-border-width': settings.secondaryBorder ? `${settings.secondaryBorderWidth}px` : '0px',
    '--cb-secondary-border': `#${settings.secondaryBorderColor}`,
    '--cb-secondary-border-hover': `#${settings.secondaryBorderHover}`,
  };

  return (
    <div className="sf-CheckoutButtons" style={style}>
      {/* Loading: a spinner in place of the label (kept, invisible, so the button keeps its size). Both stay in
          the button and cross-fade (CheckoutButtons.css). */}
      <button
        type="button"
        className={`sf-PrimaryButton sf-CheckoutButtons__primary${loading ? ' sf-PrimaryButton--loading' : ''}`}
        aria-busy={loading}
        onClick={loading ? undefined : onPrimary}
      >
        <span className="sf-PrimaryButton__label">{label}</span>
        <span className="sf-PrimaryButton__spinner">
          <span className="sf-Icon" style={{ '--sf-icon-source': `url("${spinnerIcon}")` }} aria-hidden="true" />
        </span>
      </button>
      {settings.secondaryShow && (
        <button
          type="button"
          className={settings.secondaryStyle === 'link' ? 'sf-CheckoutButtons__link' : 'sf-CheckoutButtons__secondary'}
          onClick={onSecondary}
        >
          {settings.secondaryLabel}
        </button>
      )}
    </div>
  );
}
