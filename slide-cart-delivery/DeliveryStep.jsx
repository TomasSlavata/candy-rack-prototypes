import { useEffect, useId, useRef, useState } from 'react';
import { DISCOUNT_CODES, DiscountSection, formatMoney, sizeStyle } from '../shared/storefront/SlideCart.jsx';
import alertIcon from '../shared/storefront/images/alert.svg';
import chevronDownIcon from '../shared/storefront/images/chevron-down.svg';
import chevronLeftIcon from '../shared/storefront/images/chevron-left.svg';
import closeIcon from '../shared/storefront/images/close.svg';
import infoIcon from '../shared/storefront/images/info.svg';
import plusIcon from '../shared/storefront/images/plus.svg';
import spinnerIcon from '../shared/storefront/images/spinner.svg';
import { CheckoutButtons } from './CheckoutButtons.jsx';
import { PickupPin } from './PickupPin.jsx';
import {
  SUGGEST_FROM_DIGITS,
  SUGGEST_WAIT,
  formatPostalCode,
  isCompletePostalCode,
  suggestPostalCodes,
} from './postalCode.js';
import { TOTAL_VARIABLE } from './settings.js';
import '../shared/storefront/tokens.css';
import '../shared/storefront/SlideCart.css';
import './DeliveryStep.css';

// A 20px icon in the color of its element (CSS mask) – same as the slide cart icons.
function Icon({ source }) {
  return <span className="sf-Icon" style={{ '--sf-icon-source': `url("${source}")` }} aria-hidden="true" />;
}

// Postal code field with suggestions (combobox): formatted as the customer types (postalCode.js),
// from 3 digits a list of matching codes with their city opens under it. Picking one fills the field.
// The codes come from a service, so they take a moment (SUGGEST_WAIT): meanwhile the list shows "Searching…".
// When the service finds nothing, the list says so – the customer can keep the code as typed.
// Every change of the digits asks again – typing fast asks only once the customer pauses.
// Keyboard: ↓/↑ move through the list, Enter picks, Escape closes it.
// suggest=false – a plain formatted field (admin preview).
function PostalCodeInput({ country, value, invalid, suggest, onChange, onFocus, onBlur }) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const activeOption = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false); // the service answered for the current digits
  const noResults = searched && suggestions.length === 0;
  const shown = open && (loading || searched);

  // SAMPLE: stands in for the request to the postal code service.
  const digits = value.replace(/\D/g, '');
  useEffect(() => {
    setSuggestions([]);
    setSearched(false);
    setActive(-1);
    if (!suggest || digits.length < SUGGEST_FROM_DIGITS) {
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      setSuggestions(suggestPostalCodes(country, digits));
      setLoading(false);
      setSearched(true);
    }, SUGGEST_WAIT);
    return () => clearTimeout(timer);
  }, [suggest, country, digits]);

  useEffect(() => {
    activeOption.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const change = (next) => {
    onChange?.(next);
    setOpen(true);
    setActive(-1);
  };

  const pick = (suggestion) => {
    onChange?.(suggestion.code);
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (suggestions.length === 0) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // A closed list opens on the first (↓) or last (↑) code, an open one moves and wraps around.
      const from = shown ? active : -1;
      const next = from === -1 && step === -1 ? suggestions.length - 1 : (from + step + suggestions.length) % suggestions.length;
      setOpen(true);
      setActive(next);
    } else if (event.key === 'Enter' && shown && active >= 0) {
      event.preventDefault();
      pick(suggestions[active]);
    } else if (event.key === 'Escape' && shown) {
      setOpen(false);
      setActive(-1);
    }
  };

  return (
    <span className="sf-Combobox">
      <input
        className={`sf-TextInput${invalid ? ' sf-TextInput--error' : ''}`}
        {...(suggest && {
          role: 'combobox',
          'aria-autocomplete': 'list',
          'aria-expanded': shown,
          'aria-controls': listId,
          'aria-activedescendant': shown && active >= 0 ? `${listId}-${active}` : undefined,
        })}
        autoComplete="postal-code"
        inputMode="numeric"
        value={value}
        aria-invalid={invalid}
        onChange={(event) => change(formatPostalCode(country, event.target.value))}
        onFocus={() => {
          setOpen(true);
          onFocus?.();
        }}
        onBlur={() => {
          setOpen(false);
          setActive(-1);
          onBlur?.();
        }}
        onKeyDown={onKeyDown}
      />
      {shown && (
        // mousedown would blur the field and close the list before the click lands.
        <ul
          className="sf-Suggestions"
          id={listId}
          role="listbox"
          aria-busy={loading}
          onMouseDown={(event) => event.preventDefault()}
        >
          {loading && (
            <li className="sf-Suggestions__status" role="status">
              <span className="sf-Suggestions__spinner">
                <Icon source={spinnerIcon} />
              </span>
              Searching…
            </li>
          )}
          {noResults && (
            <li className="sf-Suggestions__status" role="status">
              No matching postal codes
            </li>
          )}
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.code}
              id={`${listId}-${index}`}
              ref={index === active ? activeOption : undefined}
              className={`sf-Suggestion${index === active ? ' is-active' : ''}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => pick(suggestion)}
            >
              <span>{suggestion.code}</span>
              <span className="sf-Suggestion__city">{suggestion.city}</span>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}

// Delivery step of the slide cart (Figma "36.3 Storefront • Shipping Method"): country and postal code,
// the shipping methods for them, and the footer with the shipping price and estimated total.
// Controlled – the part decides what happens on each action. Used by the storefront part and the admin preview.
//   settings     – texts, font sizes and the link color (settings.js)
//   countries    – names for the Country select
//   methods      – [{ id, title, description?, price, pickupPoints }] – pickupPoints means the customer picks
//                  a point after choosing the method.
//   methodsState – what the Shipping method section shows: "none" the info box, "loading" a skeleton of
//                  2 methods, "shown" the methods. Without it: the methods once the postal code is complete
//                  (all digits of the country's format), the info box until then.
//   selectedId   – the chosen method, pickupPoint – the point chosen for it ({ name, address })
//   continuing   – "Checkout" waits for the methods: a spinner in the button, the step locked
//   onSecondary  – the secondary checkout button, if the settings show it (CheckoutButtons)
//   discounts    – { codes, onChange } – the Discount section works (applied codes shared with the cart step);
//                  `subtotal` is then the cart after its discounts
//   errors       – { postalCode, method } after "Checkout"; errorKey changes with every press,
//                  so the error scrolls into view again
//   variant      – how a chosen method shows: 1 separate cards, all stay visible (Figma 1.4.1.x),
//                  2 one grouped list that collapses to the chosen method (Figma 1.4.2.x)
//   radio        – TEMPORARY, the look of a checked radio button: 'check' (the Bundles radio button with a
//                  checkmark, Figma CR – Bundles 2043:9374) or 'dot' (Figma 1.4.x), until the team picks one
//   pointLayout  – TEMPORARY, the layout (prototype setting "Layout"), how a chosen pickup point shows:
//                  'inline' ("New") – in place of the method's name and description, with "Change" under it
//                  (Figma CR – Slide Cart 21480:2017, 21484:1667), 'below' ("Old") – its own row with the pin
//                  under the method (Figma 1.4.x), until the team picks one
//   fullHeight   – fills its container and scrolls the body (storefront), as in SlideCart
//   postalCodeSuggestions – suggest postal codes from 3 digits (storefront only, not the admin preview)
// TEMPORARY: where the prototype keeps the radio button look (storefront prototype settings, also read by
// the admin preview).
export const RADIO_KEY = 'slide-cart-delivery:radio';
// TEMPORARY: where the prototype keeps the variant (storefront prototype settings, also read by the admin preview).
export const VARIANT_KEY = 'slide-cart-delivery:variant';
// TEMPORARY: where the prototype keeps the layout (storefront prototype settings, also read
// by the admin preview).
export const POINT_LAYOUT_KEY = 'slide-cart-delivery:point-layout';
// TEMPORARY: the border width of the selected shipping method card, '1' or '1.5' px (storefront prototype
// settings, also read by the admin preview).
export const SELECTED_BORDER_KEY = 'slide-cart-delivery:selected-border';
// TEMPORARY: the selected shipping method card's border with Custom accent color on – the accent at '40', '60',
// '80' or '100' percent (storefront prototype settings, also read by the admin preview). Without the accent it's
// always the text color at 40%.
export const ACCENT_BORDER_KEY = 'slide-cart-delivery:accent-border';

export function DeliveryStep({
  settings,
  currency,
  subtotal,
  countries,
  country,
  postalCode,
  methods,
  selectedId,
  pickupPoint,
  errors = {},
  errorKey,
  variant = 2,
  radio = 'check',
  pointLayout = 'inline',
  selectedBorder = '1',
  accentBorder = '100',
  fullHeight = false,
  postalCodeSuggestions = false,
  methodsState,
  onCountryChange,
  continuing = false,
  onPostalCodeChange,
  onPostalCodeFocus,
  onPostalCodeBlur,
  onSelectMethod,
  onChangePickupPoint,
  onBack,
  onClose,
  onContinue,
  onSecondary,
  discounts,
}) {
  const formatPrice = (amount) => formatMoney(amount, currency);
  const shownState = methodsState ?? (isCompletePostalCode(country, postalCode) ? 'shown' : 'none');
  const showMethods = shownState === 'shown';
  // A free shipping code (Discount section) makes every method free: its price struck through and "Free".
  const freeShipping = discounts?.codes.some((code) => DISCOUNT_CODES[code]?.type === 'shipping');
  const shownMethods = freeShipping ? methods.map((method) => ({ ...method, price: 0, originalPrice: method.price })) : methods;
  const selected = shownMethods.find((method) => method.id === selectedId);
  // A pickup method counts as chosen only with its point.
  const kept = selected && (!selected.pickupPoints || pickupPoint) ? selected : null;
  // While the methods load for a new code, a kept choice waits in the footer: its old price and the total
  // stay, greyed out, until the new ones are there (as the cart's total while a quantity changes).
  const updating = shownState === 'loading' && kept !== null;
  const chosen = showMethods || updating ? kept : null;
  const total = subtotal + (chosen?.price ?? 0);
  const buttonLabel = settings.buttonLabel.replaceAll(TOTAL_VARIABLE, formatPrice(total));

  const postalCodeField = useRef(null);
  const methodError = useRef(null);
  // After "Checkout", show the error (the cart body may be scrolled away from it).
  // Only in the storefront drawer – the admin preview isn't scrollable, it would scroll the admin page.
  useEffect(() => {
    if (errorKey === undefined || !fullHeight) return;
    const target = errors.postalCode ? postalCodeField.current : methodError.current;
    target?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    // Only for a new press of the button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errorKey]);

  const className = [
    'sf-SlideCart',
    'sf-Delivery',
    radio === 'check' && 'sf-Delivery--checkRadio',
    pointLayout === 'inline' && 'sf-Delivery--pointInline',
    selectedBorder === '1.5' && 'sf-Delivery--thickSelected',
    settings.customAccent && accentBorder !== '100' && `sf-Delivery--accentBorder${accentBorder}`,
    fullHeight && 'sf-SlideCart--fullHeight',
  ]
    .filter(Boolean)
    .join(' ');

  const fontStyle = {
    '--delivery-title-size': `${settings.shippingMethodTitleSize}px`,
    '--delivery-banner-size': `${settings.bannerFontSize}px`,
    '--delivery-name-size': `${settings.methodNameFontSize}px`,
    '--delivery-description-size': `${settings.descriptionFontSize}px`,
    '--delivery-link-size': `${settings.changeLinkFontSize}px`,
    '--delivery-link-color': `#${settings.changeLinkColor}`,
  };

  return (
    <div className={className} style={fontStyle}>
      <header className="sf-SlideCart__header">
        <button type="button" className="sf-SlideCart__iconButton" aria-label="Back to cart" onClick={onBack}>
          <Icon source={chevronLeftIcon} />
        </button>
        <h2 className="sf-SlideCart__title">{settings.topBarTitle}</h2>
        <button type="button" className="sf-SlideCart__iconButton" aria-label="Close cart" onClick={onClose}>
          <Icon source={closeIcon} />
        </button>
      </header>

      {/* Continuing (waiting for the methods to go on): the step is locked and greyed out until then. */}
      <div className={`sf-SlideCart__body${continuing ? ' sf-Delivery__locked' : ''}`} inert={continuing ? '' : undefined}>
        <div className="sf-Delivery__content">
          <div className="sf-Delivery__fields">
            <label className="sf-Field">
              <span className="sf-Field__label">{settings.countryLabel}</span>
              <span className="sf-Select">
                <select
                  value={country}
                  onChange={(event) => {
                    const next = event.target.value;
                    onCountryChange?.(next);
                    // An entered postal code takes the new country's format.
                    const formatted = formatPostalCode(next, postalCode);
                    if (formatted !== postalCode) onPostalCodeChange?.(formatted);
                  }}
                >
                  {countries.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
                <Icon source={chevronDownIcon} />
              </span>
            </label>
            <label className="sf-Field" ref={postalCodeField}>
              <span className="sf-Field__label">{settings.postalCodeLabel}</span>
              <PostalCodeInput
                country={country}
                value={postalCode}
                invalid={Boolean(errors.postalCode)}
                suggest={postalCodeSuggestions}
                onChange={onPostalCodeChange}
                onFocus={onPostalCodeFocus}
                onBlur={onPostalCodeBlur}
              />
              {errors.postalCode && <span className="sf-Field__error">{settings.postalCodeError}</span>}
            </label>
          </div>

          <section className="sf-Delivery__methods">
            <h3 className="sf-Delivery__heading">{settings.shippingMethodTitle}</h3>
            {shownState === 'none' ? (
              // Shown until there are methods for the postal code (admin: Banner).
              <div className="sf-InfoBox">
                <Icon source={infoIcon} />
                <p>{settings.bannerText}</p>
              </div>
            ) : shownState === 'loading' ? (
              <MethodsSkeleton variant={variant} />
            ) : (
              <Methods
                settings={settings}
                methods={shownMethods}
                selectedId={selectedId}
                pickupPoint={pickupPoint}
                variant={variant}
                pointLayout={pointLayout}
                error={errors.method && <MethodError boxRef={methodError} text={settings.shippingMethodError} />}
                formatPrice={formatPrice}
                onSelect={onSelectMethod}
                onChangePickupPoint={onChangePickupPoint}
              />
            )}
          </section>
        </div>
      </div>

      <footer className="sf-SlideCart__footer">
        {/* The cart's Discount section – the same applied codes as on the cart step. */}
        {discounts ? (
          <DiscountSection codes={discounts.codes} onChange={discounts.onChange} />
        ) : (
          <div className="sf-SlideCart__discount">
            <span>Discount</span>
            <Icon source={plusIcon} />
          </div>
        )}
        <div className="sf-Delivery__summary">
          <div className="sf-Delivery__lines">
            {/* The Total section: Subtotal and Total rows shown or hidden, their titles and sizes. */}
            {settings.showSubtotal !== false && (
              <div className="sf-Delivery__line" style={sizeStyle(settings.subtotalFontSize)}>
                <span>{settings.subtotalTitle}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
            )}
            <div className="sf-Delivery__line">
              <span>{settings.shippingTitle}</span>
              {chosen ? (
                <span className={updating ? 'sf-Delivery__value--updating' : undefined}>
                  <ShippingPrice method={chosen} formatPrice={formatPrice} />
                </span>
              ) : (
                <span className="sf-Delivery__muted">{settings.shippingValue}</span>
              )}
            </div>
          </div>
          {settings.showTotal !== false && (
            <div className="sf-SlideCart__total" style={sizeStyle(settings.totalFontSize)}>
              <span>{settings.totalTitle}</span>
              <span className={updating ? 'sf-Delivery__value--updating' : undefined}>{formatPrice(total)}</span>
            </div>
          )}
        </div>
        <CheckoutButtons
          settings={settings}
          label={buttonLabel}
          loading={continuing}
          onPrimary={onContinue}
          onSecondary={onSecondary}
        />
      </footer>
    </div>
  );
}

// While the methods load: 2 placeholder methods in the variant's layout – separate cards (1) or one card (2).
// Name and price only: not every method has a description.
function MethodsSkeleton({ variant }) {
  const row = (
    <div className="sf-OptionRow sf-SkeletonRow">
      <span className="sf-Skeleton sf-Skeleton--radio" />
      <span className="sf-OptionRow__text">
        <span className="sf-SkeletonLine sf-SkeletonLine--name">
          <span className="sf-Skeleton" />
        </span>
      </span>
      <span className="sf-SkeletonLine sf-SkeletonLine--price">
        <span className="sf-Skeleton" />
      </span>
    </div>
  );

  return (
    <div className="sf-Delivery__list" role="status" aria-label="Loading shipping methods">
      {variant === 1 ? (
        <>
          <div className="sf-OptionCard">{row}</div>
          <div className="sf-OptionCard">{row}</div>
        </>
      ) : (
        <div className="sf-OptionCard">
          {row}
          <Divider />
          {row}
        </div>
      )}
    </div>
  );
}

function MethodError({ boxRef, text }) {
  return (
    <div className="sf-ErrorBox" ref={boxRef} role="alert">
      <Icon source={alertIcon} />
      <p>{text}</p>
    </div>
  );
}

// The shipping methods, as variant 1 or 2 (see DeliveryStep).
function Methods({ settings, methods, selectedId, pickupPoint, variant, pointLayout, error, formatPrice, onSelect, onChangePickupPoint }) {
  // Variant 2: with a method chosen, the list collapses to it; "Select different shipping method" clears
  // the choice, which opens the whole list again with nothing selected.
  const select = (id) => onSelect?.(id);

  const row = (method) => (
    <MethodRow
      key={method.id}
      method={method}
      checked={method.id === selectedId}
      pickupPoint={method.id === selectedId ? pickupPoint : null}
      pointLayout={pointLayout}
      settings={settings}
      formatPrice={formatPrice}
      onSelect={() => select(method.id)}
      onChangePickupPoint={onChangePickupPoint}
    />
  );

  if (variant === 1) {
    return (
      <div className="sf-Delivery__list" role="radiogroup" aria-label={settings.shippingMethodTitle}>
        {error}
        {methods.map((method) => (
          <div key={method.id} className={`sf-OptionCard sf-OptionCard--choice${method.id === selectedId ? ' sf-OptionCard--selected' : ''}`}>
            {row(method)}
          </div>
        ))}
      </div>
    );
  }

  const selected = methods.find((method) => method.id === selectedId);
  if (selected) {
    return (
      <div className="sf-Delivery__list" role="radiogroup" aria-label={settings.shippingMethodTitle}>
        {error}
        <div>
          <div className="sf-OptionCard sf-OptionCard--selected sf-OptionCard--raised">{row(selected)}</div>
          <button type="button" className="sf-SelectDifferent" onClick={() => select(null)}>
            <span>Select different shipping method</span>
            <Icon source={chevronDownIcon} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sf-Delivery__list" role="radiogroup" aria-label={settings.shippingMethodTitle}>
      {error}
      <div className="sf-OptionCard">
        {methods.map((method, index) => (
          <div key={method.id}>
            {index > 0 && <Divider />}
            {row(method)}
          </div>
        ))}
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div className="sf-OptionCard__divider">
      <hr className="sf-SlideCart__divider" />
    </div>
  );
}

// The chosen shipping as Shopify checkout shows it under "Shipping method" – for the demo store's checkout
// page: one row with the pickup point's name (or the method's name) and the price, in the box of a chosen
// method on the Delivery step. Not interactive.
export function ChosenShippingMethod({ currency, method, pickupPoint }) {
  return (
    <div className="sf-Delivery sf-ChosenMethod">
      <div className="sf-OptionCard sf-OptionCard--selected">
        <div className="sf-OptionRow">
          <span className="sf-ChosenMethod__name">{pickupPoint ? pickupPoint.name : method.title}</span>
          <span className="sf-ChosenMethod__price">{formatMoney(method.price, currency)}</span>
        </div>
      </div>
    </div>
  );
}

// One shipping method: radio, name, description and price; a chosen pickup method shows its point under it
// (pointLayout 'below') or in place of its name and description (pointLayout 'inline').
// A shipping method's price; with free shipping the price before it struck through and "Free".
function ShippingPrice({ method, formatPrice }) {
  if (method.originalPrice === undefined) return formatPrice(method.price);
  return (
    <span className="sf-ShippingPrice">
      <s className="sf-ShippingPrice__before">{formatPrice(method.originalPrice)}</s>
      <span>Free</span>
    </span>
  );
}

function MethodRow({ method, checked, pickupPoint, pointLayout, settings, formatPrice, onSelect, onChangePickupPoint }) {
  const textId = useId();
  if (pickupPoint && pointLayout === 'inline') {
    // "Change" can't sit inside the radio's button, so the button holds only the radio and covers the whole row
    // (CSS); the point's name and address are its label.
    return (
      <div className="sf-OptionRow sf-OptionRow--point">
        <button
          type="button"
          role="radio"
          aria-checked={checked}
          aria-labelledby={textId}
          className="sf-OptionRow__hit"
          onClick={onSelect}
        >
          <span className={`sf-Radio${checked ? ' sf-Radio--checked' : ''}`} aria-hidden="true" />
        </button>
        <span className="sf-OptionRow__text">
          <span id={textId} className="sf-OptionRow__label">
            <span className="sf-OptionRow__name">{pickupPoint.name}</span>
            <span className="sf-OptionRow__description">{pickupPoint.address}</span>
          </span>
          <button type="button" className="sf-PickupPoint__change sf-OptionRow__change" onClick={onChangePickupPoint}>
            {settings.changeLinkLabel}
          </button>
        </span>
        <span className="sf-OptionRow__price">
          <ShippingPrice method={method} formatPrice={formatPrice} />
        </span>
      </div>
    );
  }
  return (
    <>
      <button type="button" role="radio" aria-checked={checked} className="sf-OptionRow" onClick={onSelect}>
        <span className={`sf-Radio${checked ? ' sf-Radio--checked' : ''}`} aria-hidden="true" />
        <span className="sf-OptionRow__text">
          <span className="sf-OptionRow__name">{method.title}</span>
          {method.description && <span className="sf-OptionRow__description">{method.description}</span>}
        </span>
        <span className="sf-OptionRow__price">
          <ShippingPrice method={method} formatPrice={formatPrice} />
        </span>
      </button>
      {pickupPoint && (
        <>
          <Divider />
          <div className="sf-PickupPoint">
            <span className="sf-PickupPoint__pin">
              <PickupPin carrier={method.carrier} />
            </span>
            <span className="sf-PickupPoint__text">
              <span className="sf-OptionRow__name">{pickupPoint.name}</span>
              <span className="sf-OptionRow__description">{pickupPoint.address}</span>
            </span>
            <button type="button" className="sf-PickupPoint__change" onClick={onChangePickupPoint}>
              {settings.changeLinkLabel}
            </button>
          </div>
        </>
      )}
    </>
  );
}
