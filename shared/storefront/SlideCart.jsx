import { useEffect, useId, useRef, useState } from 'react';
import cancelIcon from './images/cancel.svg';
import checkIcon from './images/check.svg';
import closeIcon from './images/close.svg';
import deleteIcon from './images/delete.svg';
import discountIcon from './images/discount.svg';
import minusIcon from './images/minus.svg';
import plusIcon from './images/plus.svg';
import spinnerIcon from './images/spinner.svg';
import { CartBlockOffers, LineItemOffer } from './SlideCartOffers.jsx';
import './tokens.css';
import './SlideCart.css';

const MAX_QUANTITY = 99;
// How long removing a product takes – stands in for the request to Shopify (Figma "13.0 Microinteractions –
// Removing Product" shows the states, not the time).
const REMOVE_DELAY = 800;
// Same for changing a quantity – no design for it, it works like removing (the old price waits greyed out).
// Clicks within this time add up into one change, like a real cart that waits for the shopper to stop clicking.
const QUANTITY_DELAY = 500;

// How long applying a discount code takes – stands in for the request to Shopify (Figma "3.4 Loading").
const APPLY_DELAY = 800;

// Sample discount codes of the prototypes (Figma "2.8 Storefront – Discounts"): a product discount (10% off the
// Nike Zoom Fly 5 Premium only, shown on that product), an order discount (10% off the order, shown above the total)
// and free shipping (no price in the cart changes; the Delivery step's shipping methods are free).
//   productIds – the products a product discount applies to (item ids)
export const DISCOUNT_CODES = {
  P10: { type: 'product', percent: 10, productIds: ['zoom-fly'] },
  O10: { type: 'order', percent: 10 },
  FREE: { type: 'shipping' },
};

// The admin previews' only code, as in production: "Show order discount in preview" adds ORDER10 with a fixed
// amount off (not a percentage). It can't be applied in the Discount section – there every code is invalid.
export const PREVIEW_DISCOUNT_CODE = 'ORDER10';
const PREVIEW_DISCOUNT_AMOUNT = 1.5;

// The cart's prices with the applied discount codes:
//   lines          – the items, each with `discountedPrice` and `productDiscount` ({ code, amount }) if it has one
//   subtotal       – after the product discounts (Figma: the subtotal above the order discount codes)
//   orderDiscounts – [{ code, amount }], amount off the subtotal
//   savings        – everything the discounts take off
//   total          – what's left
export function priceCart(items, codes = []) {
  const productCode = codes.find((code) => DISCOUNT_CODES[code]?.type === 'product');
  const lines = items.map((item) => {
    if (!productCode || !DISCOUNT_CODES[productCode].productIds.includes(item.id)) return item;
    const amount = (item.price * item.quantity * DISCOUNT_CODES[productCode].percent) / 100;
    return { ...item, discountedPrice: item.price * item.quantity - amount, productDiscount: { code: productCode, amount } };
  });
  // Savings count the compare-at prices too, as in production.
  const before = items.reduce((sum, item) => sum + Math.max(item.compareAtPrice ?? 0, item.price) * item.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + (line.discountedPrice ?? line.price * line.quantity), 0);
  const orderDiscounts = codes
    .filter((code) => DISCOUNT_CODES[code]?.type === 'order')
    .map((code) => ({ code, amount: (subtotal * DISCOUNT_CODES[code].percent) / 100 }))
    .concat(codes.includes(PREVIEW_DISCOUNT_CODE) ? [{ code: PREVIEW_DISCOUNT_CODE, amount: PREVIEW_DISCOUNT_AMOUNT }] : []);
  const total = subtotal - orderDiscounts.reduce((sum, discount) => sum + discount.amount, 0);
  const cents = (amount) => Math.round(amount * 100) / 100;
  return { lines, subtotal: cents(subtotal), orderDiscounts, savings: cents(before - total), total: cents(total) };
}

// A merchant's font size (Total section) for a row – its line height follows, as the design's 14/20 and 16/22.
export const sizeStyle = (size) => (size ? { fontSize: `${size}px`, lineHeight: `${size + 6}px` } : undefined);

// A 20px icon in the color of its button (CSS mask), so hover and disabled states can recolor it.
function Icon({ source }) {
  return <span className="sf-Icon" style={{ '--sf-icon-source': `url("${source}")` }} aria-hidden="true" />;
}

// Candy Rack slide cart as the shopper sees it (Figma "CR Slide Cart"). Used by storefront parts and by
// admin previews, so its styles are scoped to .sf-SlideCart and only need tokens.css, not storefront.css.
//   items        – [{ id, title, variant, price, quantity, image }], price as a number; optional `compareAtPrice`
//                  (the price before, struck through above the price; counts into the savings), `available` (the
//                  stock – the most the stepper allows) and `stockError` (the "Only N items were added" error);
//                  a free gift line has `gift: { badge }` and `originalPrice` (struck through above its price of 0;
//                  not counted into the savings, as in production) – no stepper and no remove button
//   currency     – currency code for the prices, e.g. "USD"
//   lineItemOffer – { title, price, image }: a Candy Rack line item offer under every product (not under gifts)
//   cartBlock    – { title, offers }: Candy Rack cart block offers after the products (SlideCartOffers.jsx)
//   top          – shown at the top of the cart body, above the products (e.g. a rewards bar)
//   stickyTop    – `top` stays in place while the products scroll under it
//   totalLabel   – "Subtotal" (default) or e.g. "Estimated total"
//   showDiscount – the discount code row above the total (the Discounts section of the slide cart), static
//   discounts    – { codes, onChange, preview } makes it work (DiscountSection): codes applied (DISCOUNT_CODES), the
//                  prices follow (priceCart) – product discounts on the products, order discounts above the total;
//                  `preview` – the admin preview (no code can be applied, PREVIEW_DISCOUNT_CODE only);
//                  `error`, `open`, `hover` – the admin preview while a Discounts setting is edited: the section
//                  open with the error / open / open with Apply as while hovered; the rest: DiscountSection's props
//                  (title, collapsible, placeholder, buttonLabel, errorMessage, style – the Discounts settings)
//   totals       – the Total section of the slide cart, all optional:
//                  { showTotal, totalSize, showSubtotal, subtotalLabel, subtotalSize, showSavings, savingsLabel,
//                    savingsSize }. With an order discount the subtotal and the codes show above the total, with any
//                  discount the savings under them – each if shown. Sizes in px (default: the design's sizes).
//   note         – a line under the total, e.g. "Shipping is calculated in the next step"
//   terms        – { checked, onChange, error, errorMessage, required }: the Terms and conditions checkbox above the
//                  buttons (Figma CR – Slide Cart – Terms and Conditions 22:242); without onChange it can't be changed
//                  (admin preview); `error` – the required consent error under it, `errorMessage` its text;
//                  `required` false – only the text, no checkbox (as production without Required consent)
//   checkoutLabel, onCheckout – the footer button (default "Checkout", does nothing)
//   actions      – the footer's buttons instead of that one (e.g. a feature's own checkout buttons)
//   focusStepper – the first product's quantity stepper looks as while typing in it (admin preview: the accent)
//   fullHeight   – fills its container and scrolls the body (storefront), otherwise as tall as its content
//                  with a minimum height (admin preview)
// Without items it shows the empty cart (Figma "1.2 Slide Cart (Empty Cart)"): no title, `top` or footer,
// "Continue shopping" closes the cart.
// Removing a product waits REMOVE_DELAY: meanwhile the delete button spins, the product is faded out
// and the total greyed out – then the product goes and the count and total update.
// Changing a quantity waits QUANTITY_DELAY: the stepper shows the new quantity right away, the product's
// price and the total wait greyed out – then they (and the count and `top`) update.
export function SlideCart({
  items,
  currency,
  lineItemOffer,
  cartBlock,
  top,
  stickyTop = false,
  totalLabel = 'Subtotal',
  showDiscount = false,
  discounts,
  totals = {},
  note,
  terms,
  checkoutLabel = 'Checkout',
  onCheckout,
  actions,
  focusStepper = false,
  fullHeight = false,
  onQuantityChange,
  onRemove,
  onClose,
}) {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const pricing = priceCart(items, discounts?.codes);
  const formatPrice = (amount) => formatMoney(amount, currency);
  const [removingIds, setRemovingIds] = useState([]);
  // Quantities chosen but not applied yet, by product id, and their timers.
  const [pendingQuantities, setPendingQuantities] = useState({});
  const quantityTimers = useRef({});
  useEffect(() => () => Object.values(quantityTimers.current).forEach(clearTimeout), []);

  const dropPending = (id) => {
    clearTimeout(quantityTimers.current[id]);
    delete quantityTimers.current[id];
    setPendingQuantities(({ [id]: _dropped, ...others }) => others);
  };

  const changeQuantity = (id, quantity) => {
    if (!onQuantityChange) return;
    setPendingQuantities((current) => ({ ...current, [id]: quantity }));
    clearTimeout(quantityTimers.current[id]);
    quantityTimers.current[id] = setTimeout(() => {
      onQuantityChange(id, quantity);
      dropPending(id);
    }, QUANTITY_DELAY);
  };

  const remove = (id) => {
    if (!onRemove || removingIds.includes(id)) return;
    dropPending(id);
    setRemovingIds((current) => [...current, id]);
    setTimeout(() => {
      onRemove(id);
      setRemovingIds((current) => current.filter((removing) => removing !== id));
    }, REMOVE_DELAY);
  };

  const updating = removingIds.length > 0 || Object.keys(pendingQuantities).length > 0;
  const valueClass = updating ? 'sf-SlideCart__totalValue--updating' : undefined;
  const { orderDiscounts } = pricing;
  const className = `sf-SlideCart${fullHeight ? ' sf-SlideCart--fullHeight' : ''}`;
  const closeButton = (
    <button type="button" className="sf-SlideCart__iconButton" aria-label="Close cart" onClick={onClose}>
      <Icon source={closeIcon} />
    </button>
  );

  if (items.length === 0) {
    return (
      <div className={className}>
        <header className="sf-SlideCart__header sf-SlideCart__header--empty">{closeButton}</header>
        <div className="sf-SlideCart__emptyState">
          <h2 className="sf-SlideCart__title">Your cart is empty</h2>
          <button type="button" className="sf-PrimaryButton" onClick={onClose}>
            Continue shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <header className="sf-SlideCart__header">
        <h2 className="sf-SlideCart__title">Cart ({count})</h2>
        {closeButton}
      </header>

      <div className="sf-SlideCart__body">
        {top && <div className={stickyTop ? 'sf-SlideCart__top sf-SlideCart__top--sticky' : 'sf-SlideCart__top'}>{top}</div>}

        <div className="sf-SlideCart__products">
          {pricing.lines.map((item, index) => (
            <div key={item.id} className="sf-SlideCart__product">
              {index > 0 && <hr className="sf-SlideCart__divider" />}
              <ProductCard
                item={item}
                removing={removingIds.includes(item.id)}
                pendingQuantity={pendingQuantities[item.id]}
                formatPrice={formatPrice}
                focusStepper={focusStepper && index === 0}
                onQuantityChange={(quantity) => changeQuantity(item.id, quantity)}
                onRemove={() => remove(item.id)}
              />
              {lineItemOffer && !item.gift && <LineItemOffer offer={lineItemOffer} formatPrice={formatPrice} />}
            </div>
          ))}
        </div>
        {cartBlock && <CartBlockOffers block={cartBlock} formatPrice={formatPrice} />}
      </div>

      <footer className="sf-SlideCart__footer">
        {discounts ? (
          <DiscountSection {...discounts} forceError={discounts.error} forceOpen={discounts.open} />
        ) : (
          showDiscount && (
            <div className="sf-SlideCart__discount">
              <span>Discount</span>
              <Icon source={plusIcon} />
            </div>
          )
        )}
        {/* Figma "Subtotal & Discounts Section": 8px between its rows, 2px inside the subtotal and codes. */}
        {(orderDiscounts.length > 0 || pricing.savings > 0 || totals.showTotal !== false) && (
          <div className="sf-SlideCart__summary">
            {orderDiscounts.length > 0 && totals.showSubtotal !== false && (
              <div className="sf-SlideCart__lines" style={sizeStyle(totals.subtotalSize)}>
                <div className="sf-SlideCart__line">
                  <span>{totals.subtotalLabel ?? 'Subtotal'}</span>
                  <span className={valueClass}>{formatPrice(pricing.subtotal)}</span>
                </div>
                {orderDiscounts.map((discount) => (
                  <div key={discount.code} className="sf-SlideCart__line">
                    <span className="sf-SlideCart__code">
                      <Icon source={discountIcon} />
                      {discount.code}
                    </span>
                    <span className={valueClass}>−{formatPrice(discount.amount)}</span>
                  </div>
                ))}
              </div>
            )}
            {pricing.savings > 0 && totals.showSavings !== false && (
              <div className="sf-SlideCart__line sf-SlideCart__savings" style={sizeStyle(totals.savingsSize)}>
                <span>{totals.savingsLabel ?? 'Savings'}</span>
                <span className={valueClass}>{formatPrice(pricing.savings)}</span>
              </div>
            )}
            {totals.showTotal !== false && (
              <div className="sf-SlideCart__total" style={sizeStyle(totals.totalSize)}>
                <span>{totalLabel}</span>
                <span className={valueClass}>{formatPrice(pricing.total)}</span>
              </div>
            )}
          </div>
        )}
        {note && <p className="sf-SlideCart__note">{note}</p>}
        {terms && (
          <TermsCheckbox
            checked={terms.checked}
            onChange={terms.onChange}
            error={terms.error}
            errorMessage={terms.errorMessage}
            required={terms.required}
          />
        )}
        {actions ?? (
          <button type="button" className="sf-PrimaryButton sf-SlideCart__checkout" onClick={onCheckout}>
            {checkoutLabel}
          </button>
        )}
      </footer>
    </div>
  );
}

function ProductCard({ item, removing, pendingQuantity, formatPrice, focusStepper, onQuantityChange, onRemove }) {
  const updating = pendingQuantity !== undefined;
  return (
    <div className={`sf-ProductCard${removing ? ' sf-ProductCard--removing' : ''}`} aria-busy={removing}>
      <img className="sf-ProductCard__thumbnail" src={item.image} alt="" />
      <div className="sf-ProductCard__content">
        <div className="sf-ProductCard__heading">
          <div className="sf-ProductCard__name">
            {item.gift && <span className="sf-OfferBadge sf-OfferBadge--gift">{item.gift.badge}</span>}
            <p className="sf-ProductCard__title">{item.title}</p>
            <p className="sf-ProductCard__variant">{item.variant}</p>
            {/* A product discount code with its amount (Figma "3.5 Product Discount"). */}
            {item.productDiscount && (
              <p className="sf-ProductCard__discount">
                <Icon source={discountIcon} />
                <span>{item.productDiscount.code}</span>
                <span>(−{formatPrice(item.productDiscount.amount)})</span>
              </p>
            )}
          </div>
          {item.gift ? (
            // A free gift (as production): no quantity – its price before struck through and 0 to the right of
            // the name, at its top.
            <p className="sf-ProductCard__price sf-ProductCard__giftPrice">
              {item.originalPrice > 0 && <s className="sf-ProductCard__compareAt">{formatPrice(item.originalPrice)}</s>}
              <span>{formatPrice(0)}</span>
            </p>
          ) : removing ? (
            // Icon button "Loading" state – stays at full opacity while the rest of the card fades.
            <span className="sf-SlideCart__iconButton sf-SlideCart__iconButton--loading" role="status" aria-label="Removing">
              <Icon source={spinnerIcon} />
            </span>
          ) : (
            <button type="button" className="sf-SlideCart__iconButton" aria-label={`Remove ${item.title}`} onClick={onRemove}>
              <Icon source={deleteIcon} />
            </button>
          )}
        </div>
        {item.gift ? null : (
        <div className="sf-ProductCard__quantity">
          <div className="sf-ProductCard__bottom">
            <QuantityStepper
              quantity={pendingQuantity ?? item.quantity}
              max={item.available ?? MAX_QUANTITY}
              label={item.title}
              focused={focusStepper}
              onChange={onQuantityChange}
            />
            <p className={`sf-ProductCard__price${updating ? ' sf-ProductCard__price--updating' : ''}`}>
              {(item.discountedPrice !== undefined || item.compareAtPrice > item.price) && (
                <s className="sf-ProductCard__compareAt">
                  {formatPrice(Math.max(item.compareAtPrice ?? 0, item.price) * item.quantity)}
                </s>
              )}
              <span>{formatPrice(item.discountedPrice ?? item.price * item.quantity)}</span>
            </p>
          </div>
          {/* Stock error (Figma 10745:37042): more was added than is in stock – Shopify's message, as in production. */}
          {item.stockError && (
            <p className="sf-Field__error" role="alert">
              Only {item.available} items were added to your cart due to availability.
            </p>
          )}
        </div>
        )}
      </div>
    </div>
  );
}

// Discount section of the cart footer (Figma "2.8 Storefront – Discounts"): an accordion – collapsed by default –
// with a discount code field, Apply and a tag for each applied code (× removes it). It opens and closes with an
// animation (as production: the height, --sf-duration-expand). Apply waits APPLY_DELAY with a spinner; an unknown
// or already applied code shows an error under the field until it's edited.
//   codes    – the applied codes (DISCOUNT_CODES)
//   onChange – the new list of codes
//   preview – the admin preview, as in production: Apply shows the error right away (no code is checked or
//             applied) and a tag's remove button does nothing
//   forceError, forceOpen, hover – the admin preview while a Discounts setting is edited: the section open with the
//             error (as after Apply) / open / open with Apply as while hovered; when they go, it's as before
//   collapsible – off: no title, the field always shows (Discounts › Collapsible discount field)
//   title, placeholder, buttonLabel, errorMessage – the texts; style – the sizes and Apply's colors as --discount-…
//             variables (slide-cart-delivery/discounts.js; without them, the design's look)
export function DiscountSection({
  codes = [],
  onChange,
  preview = false,
  forceError = false,
  forceOpen = false,
  hover = false,
  collapsible = true,
  title = 'Discount',
  placeholder = 'Discount code',
  buttonLabel = 'Apply',
  errorMessage = 'Enter a valid discount code',
  style,
}) {
  const [userOpen, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [applying, setApplying] = useState(false);
  const [userError, setError] = useState(false);
  const open = !collapsible || userOpen || forceOpen || forceError || hover;
  const error = userError || forceError;
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const inputId = useId();
  const contentId = useId();

  const apply = () => {
    const code = value.trim().toUpperCase();
    if (preview) {
      setError(true);
      return;
    }
    if (!code || applying) return;
    setApplying(true);
    timer.current = setTimeout(() => {
      setApplying(false);
      if (DISCOUNT_CODES[code] && !codes.includes(code)) {
        onChange([...codes, code]);
        setValue('');
      } else {
        setError(true);
      }
    }, APPLY_DELAY);
  };

  return (
    <div className={`sf-DiscountSection${collapsible ? '' : ' sf-DiscountSection--static'}`} style={style}>
      {collapsible && (
        <button
          type="button"
          className="sf-DiscountSection__toggle"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen(!open)}
        >
          <span>{title}</span>
          <Icon source={open ? minusIcon : plusIcon} />
        </button>
      )}
      {/* Always there, so it can open and close with the animation; closed, it can't be reached (inert). */}
      <div
        id={contentId}
        className={`sf-DiscountSection__content${open ? ' sf-DiscountSection__content--open' : ''}`}
        inert={open ? undefined : ''}
      >
        <div className="sf-DiscountSection__inner">
          <form
            className="sf-DiscountSection__form"
            onSubmit={(event) => {
              event.preventDefault();
              apply();
            }}
          >
            <div className="sf-DiscountSection__field">
              <input
                id={inputId}
                className={`sf-TextInput${error ? ' sf-TextInput--error' : ''}`}
                placeholder={placeholder}
                aria-label={placeholder}
                aria-invalid={error}
                aria-describedby={error ? `${inputId}-error` : undefined}
                value={value}
                autoComplete="off"
                onChange={(event) => {
                  setValue(event.target.value);
                  setError(false);
                }}
              />
              {error && (
                <p id={`${inputId}-error`} className="sf-Field__error">
                  {errorMessage}
                </p>
              )}
            </div>
            <button
              type="submit"
              className={`sf-PrimaryButton sf-DiscountSection__apply${applying ? ' sf-DiscountSection__apply--loading' : ''}${hover ? ' sf-DiscountSection__apply--hover' : ''}`}
              aria-busy={applying}
            >
              <span className="sf-DiscountSection__applyLabel">{buttonLabel}</span>
              {/* Always there: the label and the spinner cross-fade (SlideCart.css). */}
              <span className="sf-DiscountSection__spinner" aria-hidden="true">
                <Icon source={spinnerIcon} />
              </span>
            </button>
          </form>
          {codes.length > 0 && (
            <ul className="sf-DiscountSection__tags">
              {codes.map((code) => (
                <li key={code} className="sf-DiscountTag">
                  <span className="sf-DiscountTag__code">
                    <Icon source={discountIcon} />
                    {code}
                  </span>
                  <button
                    type="button"
                    className="sf-DiscountTag__remove"
                    aria-label={`Remove ${code}`}
                    onClick={preview ? undefined : () => onChange(codes.filter((applied) => applied !== code))}
                  >
                    <Icon source={cancelIcon} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

// Terms and conditions checkbox (Figma CR – Slide Cart – UXD-187, Checkbox 11416:32815): checked it's filled with
// the accent and shows the checkmark in Design › Checkmark color.
// error – the required consent error (production: after Checkout with the box unchecked) – red box, the message under it.
// required – false: only the text, no checkbox and no error (Terms and conditions › Required consent off, as production).
function TermsCheckbox({
  checked = false,
  onChange,
  error = false,
  errorMessage = 'You must agree to the terms and conditions',
  required = true,
}) {
  const errorId = useId();
  if (!required) return <p className="sf-Terms__text">I agree to the terms and conditions</p>;
  const checkbox = (
    <label className={`sf-Checkbox${error ? ' sf-Checkbox--error' : ''}`}>
      <input
        type="checkbox"
        className="sf-Checkbox__input"
        checked={checked}
        readOnly={!onChange}
        aria-invalid={error}
        aria-describedby={error ? errorId : undefined}
        onChange={onChange ? (event) => onChange(event.target.checked) : undefined}
      />
      <span className="sf-Checkbox__box" aria-hidden="true" style={{ '--sf-icon-source': `url("${checkIcon}")` }} />
      <span>I agree to the terms and conditions</span>
    </label>
  );
  if (!error) return checkbox;
  return (
    <div className="sf-Terms">
      {checkbox}
      <p id={errorId} className="sf-Field__error sf-Terms__error" role="alert">
        {errorMessage}
      </p>
    </div>
  );
}

// Quantity stepper (Figma "Quantity Stepper"): − and + buttons, the number can also be typed.
// At 1 the minus is disabled – the shopper removes the product with the delete button instead.
// A typed number applies on blur or Enter; a blank or 0 goes back to the last quantity.
// `focused` – looks as while typing in it, without focus (admin preview).
function QuantityStepper({ quantity, max = MAX_QUANTITY, label, focused = false, onChange }) {
  const [draft, setDraft] = useState(null); // what's typed, while the field is focused

  const finish = () => {
    const typed = Number.parseInt(draft, 10);
    if (typed >= 1) onChange(Math.min(max, typed));
    setDraft(null);
  };

  return (
    <div className={`sf-QuantityStepper${focused ? ' sf-QuantityStepper--focused' : ''}`}>
      <button
        type="button"
        className="sf-QuantityStepper__button"
        aria-label="Decrease quantity"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        <Icon source={minusIcon} />
      </button>
      <input
        className="sf-QuantityStepper__value"
        aria-label={`Quantity of ${label}`}
        inputMode="numeric"
        value={draft ?? quantity}
        onFocus={(event) => event.target.select()}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 2))}
        onBlur={finish}
        onKeyDown={(event) => event.key === 'Enter' && event.target.blur()}
      />
      <button
        type="button"
        className="sf-QuantityStepper__button"
        aria-label="Increase quantity"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        <Icon source={plusIcon} />
      </button>
    </div>
  );
}

// 79.99 → "$79.99" – how the store shows prices.
export function formatMoney(amount, currency) {
  return amount.toLocaleString('en-US', { style: 'currency', currency });
}
