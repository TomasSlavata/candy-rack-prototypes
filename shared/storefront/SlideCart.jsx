import { useEffect, useRef, useState } from 'react';
import closeIcon from './images/close.svg';
import deleteIcon from './images/delete.svg';
import discountIcon from './images/discount.svg';
import plusIcon from './images/plus.svg';
import spinnerIcon from './images/spinner.svg';
import './tokens.css';
import './SlideCart.css';

const MAX_QUANTITY = 99;
// How long removing a product takes – stands in for the request to Shopify (Figma "13.0 Microinteractions –
// Removing Product" shows the states, not the time).
const REMOVE_DELAY = 800;
// Same for changing a quantity – no design for it, it works like removing (the old price waits greyed out).
// Clicks within this time add up into one change, like a real cart that waits for the shopper to stop clicking.
const QUANTITY_DELAY = 500;

// A merchant's font size (Total section) for a row – its line height follows, as the design's 14/20 and 16/22.
export const sizeStyle = (size) => (size ? { fontSize: `${size}px`, lineHeight: `${size + 6}px` } : undefined);

// A 20px icon in the color of its button (CSS mask), so hover and disabled states can recolor it.
function Icon({ source }) {
  return <span className="sf-Icon" style={{ '--sf-icon-source': `url("${source}")` }} aria-hidden="true" />;
}

// Candy Rack slide cart as the shopper sees it (Figma "CR Slide Cart"). Used by storefront parts and by
// admin previews, so its styles are scoped to .sf-SlideCart and only need tokens.css, not storefront.css.
//   items        – [{ id, title, variant, price, quantity, image }], price as a number
//   currency     – currency code for the prices, e.g. "USD"
//   top          – shown at the top of the cart body, above the products (e.g. a rewards bar)
//   stickyTop    – `top` stays in place while the products scroll under it
//   totalLabel   – "Subtotal" (default) or e.g. "Estimated total"
//   showDiscount – the discount code row above the total (the Discounts section of the slide cart)
//   totals       – the Total section of the slide cart, all optional:
//                  { showTotal, totalSize, showSubtotal, subtotalLabel, subtotalSize, showSavings, savingsLabel,
//                    savingsSize, orderDiscount: { code, amount } }. With an order discount the subtotal (before it)
//                  and the code show above the total, and the savings (the discount) under them – each if shown.
//                  Sizes in px (default: the design's sizes).
//   note         – a line under the total, e.g. "Shipping is calculated in the next step"
//   checkoutLabel, onCheckout – the footer button (default "Checkout", does nothing)
//   actions      – the footer's buttons instead of that one (e.g. a feature's own checkout buttons)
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
  top,
  stickyTop = false,
  totalLabel = 'Subtotal',
  showDiscount = false,
  totals = {},
  note,
  checkoutLabel = 'Checkout',
  onCheckout,
  actions,
  fullHeight = false,
  onQuantityChange,
  onRemove,
  onClose,
}) {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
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
  const orderDiscount = totals.orderDiscount;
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
          {items.map((item, index) => (
            <div key={item.id} className="sf-SlideCart__product">
              {index > 0 && <hr className="sf-SlideCart__divider" />}
              <ProductCard
                item={item}
                removing={removingIds.includes(item.id)}
                pendingQuantity={pendingQuantities[item.id]}
                formatPrice={formatPrice}
                onQuantityChange={(quantity) => changeQuantity(item.id, quantity)}
                onRemove={() => remove(item.id)}
              />
            </div>
          ))}
        </div>
      </div>

      <footer className="sf-SlideCart__footer">
        {showDiscount && (
          <div className="sf-SlideCart__discount">
            <span>Discount</span>
            <Icon source={plusIcon} />
          </div>
        )}
        {/* Figma "Subtotal & Discounts Section": 8px between its rows, 2px inside the subtotal and codes. */}
        {(orderDiscount || totals.showTotal !== false) && (
          <div className="sf-SlideCart__summary">
            {orderDiscount && totals.showSubtotal !== false && (
              <div className="sf-SlideCart__lines" style={sizeStyle(totals.subtotalSize)}>
                <div className="sf-SlideCart__line">
                  <span>{totals.subtotalLabel ?? 'Subtotal'}</span>
                  <span className={valueClass}>{formatPrice(total)}</span>
                </div>
                <div className="sf-SlideCart__line">
                  <span className="sf-SlideCart__code">
                    <Icon source={discountIcon} />
                    {orderDiscount.code}
                  </span>
                  <span className={valueClass}>−{formatPrice(orderDiscount.amount)}</span>
                </div>
              </div>
            )}
            {orderDiscount && totals.showSavings !== false && (
              <div className="sf-SlideCart__line sf-SlideCart__savings" style={sizeStyle(totals.savingsSize)}>
                <span>{totals.savingsLabel ?? 'Savings'}</span>
                <span className={valueClass}>{formatPrice(orderDiscount.amount)}</span>
              </div>
            )}
            {totals.showTotal !== false && (
              <div className="sf-SlideCart__total" style={sizeStyle(totals.totalSize)}>
                <span>{totalLabel}</span>
                <span className={valueClass}>{formatPrice(total - (orderDiscount?.amount ?? 0))}</span>
              </div>
            )}
          </div>
        )}
        {note && <p className="sf-SlideCart__note">{note}</p>}
        {actions ?? (
          <button type="button" className="sf-PrimaryButton sf-SlideCart__checkout" onClick={onCheckout}>
            {checkoutLabel}
          </button>
        )}
      </footer>
    </div>
  );
}

function ProductCard({ item, removing, pendingQuantity, formatPrice, onQuantityChange, onRemove }) {
  const updating = pendingQuantity !== undefined;
  return (
    <div className={`sf-ProductCard${removing ? ' sf-ProductCard--removing' : ''}`} aria-busy={removing}>
      <img className="sf-ProductCard__thumbnail" src={item.image} alt="" />
      <div className="sf-ProductCard__content">
        <div className="sf-ProductCard__heading">
          <div className="sf-ProductCard__name">
            <p className="sf-ProductCard__title">{item.title}</p>
            <p className="sf-ProductCard__variant">{item.variant}</p>
          </div>
          {removing ? (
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
        <div className="sf-ProductCard__bottom">
          <QuantityStepper quantity={pendingQuantity ?? item.quantity} label={item.title} onChange={onQuantityChange} />
          <p className={`sf-ProductCard__price${updating ? ' sf-ProductCard__price--updating' : ''}`}>
            {formatPrice(item.price * item.quantity)}
          </p>
        </div>
      </div>
    </div>
  );
}

// Quantity stepper (Figma "Quantity Stepper"): − and + buttons, the number can also be typed.
// At 1 the minus is disabled – the shopper removes the product with the delete button instead.
// A typed number applies on blur or Enter; a blank or 0 goes back to the last quantity.
function QuantityStepper({ quantity, label, onChange }) {
  const [draft, setDraft] = useState(null); // what's typed, while the field is focused

  const finish = () => {
    const typed = Number.parseInt(draft, 10);
    if (typed >= 1) onChange(Math.min(MAX_QUANTITY, typed));
    setDraft(null);
  };

  return (
    <div className="sf-QuantityStepper">
      <button
        type="button"
        className="sf-QuantityStepper__button"
        aria-label="Decrease quantity"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        <span className="sf-QuantityStepper__minus" />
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
        disabled={quantity >= MAX_QUANTITY}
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
