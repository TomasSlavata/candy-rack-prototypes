import { useEffect, useRef, useState } from 'react';
import { renderStorefront } from '../../shared/storefront/StorefrontShell.jsx';
import { SlideCart, formatMoney, priceCart } from '../../shared/storefront/SlideCart.jsx';
import { usePersistentState, useFeatureSettings } from '../../shared/usePersistentState.js';
import herschelBackpack from '../../shared/storefront/images/herschel-backpack.png';
import acgCanwellGlacier from '../../shared/storefront/images/acg-canwell-glacier.webp';
import nikeZoomFly from '../../shared/storefront/images/nike-zoom-fly.png';
import spinnerIcon from '../../shared/storefront/images/spinner.svg';
import {
  ACTIONS_VARIANT_DEFAULT,
  ACTIONS_VARIANT_KEY,
  CURRENCY,
  DEFAULT_SETTINGS,
  TOTAL_VARIABLE,
  cartTotals,
  withDefaultTexts,
} from '../settings.js';
import { CheckoutButtons } from '../CheckoutButtons.jsx';
import { cornerStyle, designStyle } from '../design.js';
import {
  ChosenShippingMethod,
  DeliveryStep,
  POINT_LAYOUT_KEY,
  RADIO_KEY,
  ACCENT_BORDER_KEY,
  SELECTED_BORDER_KEY,
  SUBTOTAL_MODE_KEY,
  VARIANT_KEY,
} from '../DeliveryStep.jsx';
import { METHODS_WAIT, SAMPLE_PREFIXES, isCompletePostalCode, isExistingPostalCode } from '../postalCode.js';
import { PickupPointModal } from './PickupPointModal.jsx';
import { StepTransition, TRANSITIONS } from './StepTransition.jsx';
import './styles.css';

// Products of the demo store, as in the rewards bar prototype. The cart starts with the Nike only, at $100 as in
// Figma "36.3 Storefront • Shipping Method" – a Czech store.
const PRODUCTS = [
  { id: 'canwell-glacier', title: 'ACG Canwell Glacier', variant: 'M / Black', price: 139.99, image: acgCanwellGlacier },
  { id: 'zoom-fly', title: 'Nike Zoom Fly 5 Premium', variant: '44 / White', price: 100, image: nikeZoomFly },
  { id: 'backpack', title: 'Herschel Classic Backpack', variant: 'One Size / Black', price: 29.99, image: herschelBackpack },
];
// How long adding a product takes – stands in for the request to Shopify. Meanwhile its button shows a spinner.
const ADD_DELAY = 800;

const INITIAL_CART = [{ ...PRODUCTS[1], quantity: 1 }];
const COUNTRIES = ['Czechia', 'Slovakia', 'Poland', 'Hungary', 'Romania'];

// Shipping methods for any postal code (Shopify returns them for the address – Storefront API CartDeliveryOption).
// Pickup methods come with their points: in production the pickup point app (e.g. Globe Pickup Points & Shipping)
// shows its own map; the points here are made up, only the first Zásilkovna ones are from Figma.
// distance, allDay (open 24/7) and map (the pin's place on the mock map, in % of its width and height) are
// only for the pickup point app mock.
const METHODS = [
  {
    id: 'zasilkovna',
    carrier: 'packeta', // which pin its points have (PickupPin.jsx)
    title: 'Zásilkovna pickup point',
    description: '1–2 business days',
    price: 2.99,
    pickupPoints: [
      { id: 'z-box-karlin', name: 'Z-BOX Praha 8, Karlín, Křižíkova 213/44', address: 'Křižíkova 44, Praha, 186 00', distance: '0.35 km', allDay: true, map: { x: 46, y: 52 } },
      { id: 'ella-shop', name: 'ELLA Shop', address: 'Dělnická 71, Praha, 170 00', distance: '0.52 km', allDay: false, map: { x: 28, y: 22 } },
      { id: 'z-box-florenc', name: 'Z-BOX Praha 8, Florenc', address: 'Křižíkova 2, Praha, 186 00', distance: '0.70 km', allDay: true, map: { x: 18, y: 64 } },
      { id: 'z-box-invalidovna', name: 'Z-BOX Praha 8, Karlín, Sokolovská 663/136c', address: 'Sokolovská 663/136c, Praha, 186 00', distance: '0.74 km', allDay: true, map: { x: 72, y: 40 } },
      { id: 'albert-molakova', name: 'Praha 8, Karlín, Molákova 576/11', address: 'Molákova 576/11, Praha, 186 00', distance: '0.81 km', allDay: false, map: { x: 80, y: 58 } },
      { id: 'z-box-holesovice', name: 'Z-BOX Praha 7, Holešovice, Jankovcova 1566/2b', address: 'Jankovcova 1566/2b, Praha, 170 00', distance: '1.20 km', allDay: true, map: { x: 58, y: 14 } },
    ],
  },
  {
    id: 'ppl',
    carrier: 'ppl',
    title: 'PPL pickup point',
    description: '1–2 business days',
    price: 3.49,
    pickupPoints: [
      { id: 'ppl-albert', name: 'PPL Parcelshop – Albert Karlín', address: 'Sokolovská 100, Praha, 186 00', distance: '0.28 km', allDay: false, map: { x: 40, y: 46 } },
      { id: 'ppl-box-vitkova', name: 'PPL Parcelbox Vítkova', address: 'Vítkova 12, Praha, 186 00', distance: '0.46 km', allDay: true, map: { x: 62, y: 62 } },
      { id: 'ppl-trafika-thamova', name: 'PPL Parcelshop – Trafika Thámova', address: 'Thámova 18, Praha, 186 00', distance: '0.63 km', allDay: false, map: { x: 24, y: 30 } },
      { id: 'ppl-box-palmovka', name: 'PPL Parcelbox Palmovka', address: 'Na Žertvách 2, Praha, 180 00', distance: '1.10 km', allDay: true, map: { x: 84, y: 26 } },
      { id: 'ppl-billa-zizkov', name: 'PPL Parcelshop – Billa Žižkov', address: 'Husitská 22, Praha, 130 00', distance: '1.35 km', allDay: false, map: { x: 30, y: 78 } },
    ],
  },
  { id: 'gls', title: 'GLS home delivery', description: 'Next business day', price: 4.99 },
];

const RADIOS = [
  { value: 'check', label: 'Check' },
  { value: 'dot', label: 'Dot' },
];

const ACCENT_BORDERS = [
  { value: '40', label: '40%' },
  { value: '60', label: '60%' },
  { value: '80', label: '80%' },
  { value: '100', label: '100%' },
];

// TEMPORARY: A – a row for each order code under Subtotal, C – Subtotal after all discounts (DeliveryStep).
const SUBTOTAL_MODES = [
  { value: 'rows', label: 'Code rows' },
  { value: 'included', label: 'In subtotal' },
];

const SELECTED_BORDERS = [
  { value: '1', label: '1px' },
  { value: '1.5', label: '1.5px' },
];

const POINT_LAYOUTS = [
  { value: 'inline', label: 'New' },
  { value: 'below', label: 'Old' },
];

const VARIANTS = [
  { value: 2, label: 'Grouped' },
  { value: 1, label: 'Cards' },
];

// Slide cart with the Delivery step. Texts and font sizes come from the admin part (after Save).
// Everything else lives only in this page (a reload starts over), except the variant switch.
function Storefront() {
  const [savedSettings] = useFeatureSettings(DEFAULT_SETTINGS);
  // Empty texts show their defaults, as in production.
  // TEMPORARY: the Checkout buttons variant picked in the admin prototype settings (labels, secondary button).
  const [actionsVariant] = usePersistentState(ACTIONS_VARIANT_KEY, ACTIONS_VARIANT_DEFAULT);
  const settings = withDefaultTexts(savedSettings, actionsVariant);
  // TEMPORARY: compares the two ways a chosen method can show, until the team picks one.
  const [variant, setVariant] = usePersistentState(VARIANT_KEY, 2);
  // TEMPORARY: compares ways to go from the cart to the Delivery step and back.
  const [transition, setTransition] = usePersistentState('slide-cart-delivery:transition', 'parallax');
  // TEMPORARY: compares two looks of a checked radio button.
  const [radio, setRadio] = usePersistentState(RADIO_KEY, 'check');
  // TEMPORARY: compares two ways a chosen pickup point shows in its method's card.
  const [pointLayout, setPointLayout] = usePersistentState(POINT_LAYOUT_KEY, 'inline');
  // TEMPORARY: compares the border width of the selected shipping method card.
  const [selectedBorder, setSelectedBorder] = usePersistentState(SELECTED_BORDER_KEY, '1');
  // TEMPORARY: with Custom accent color on, the selected card's border is the accent at 40–100%.
  const [accentBorder, setAccentBorder] = usePersistentState(ACCENT_BORDER_KEY, '100');
  // TEMPORARY: compares how the Delivery summary shows order discounts.
  const [subtotalMode, setSubtotalMode] = usePersistentState(SUBTOTAL_MODE_KEY, 'rows');

  const [cart, setCart] = useState(INITIAL_CART);
  const [isCartOpen, setCartOpen] = useState(true);
  const [step, setStep] = useState('cart'); // 'cart' | 'delivery'
  const [checkedOut, setCheckedOut] = useState(false);

  const [country, setCountry] = useState(COUNTRIES[0]);
  const [postalCode, setPostalCode] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [pickupPoints, setPickupPoints] = useState({}); // chosen point by method id
  // The pickup point app: { methodId } – the pickup method it picks a point for.
  const [modal, setModal] = useState(null);
  const [errors, setErrors] = useState({});
  const [errorKey, setErrorKey] = useState(undefined);

  // Shipping method section: "none" (info box), "loading" (skeleton) or "shown" (methods).
  // Every complete postal code loads its methods (SAMPLE: the same methods for any code).
  // While the customer edits the code (the field has focus), the methods (and the footer) stay as they are, until:
  //   – the code is complete again: they load again. The same code keeps the chosen method and point;
  //     a different code keeps a home delivery but drops a pickup method with its point (it was near
  //     the old address), so the customer picks a point again;
  //   – the customer leaves the field with an incomplete (or empty) code, or "Checkout"
  //     with an incomplete code: back to the info box.
  // Postal code error: shown once the customer leaves the field with a code that's filled in but not valid –
  // incomplete, or one that doesn't exist (known when the answer comes, also if it comes after they left).
  // While they're in the field, the suggestions say "No matching postal codes" instead (and would cover it).
  // Once shown, it stays (also back in the field) until the code changes. An empty field gets it only
  // from "Checkout".
  const complete = isCompletePostalCode(country, postalCode);
  const loadKey = complete ? `${country} ${postalCode}` : null;
  const [methodsState, setMethodsState] = useState('none');
  const [hadMethods, setHadMethods] = useState(false); // methods were shown before this edit
  const choiceKey = useRef(null); // the code the chosen method and point are for
  const [unknownKey, setUnknownKey] = useState(null); // the code the answer said doesn't exist
  const postalCodeFocused = useRef(false);
  useEffect(() => {
    if (loadKey) {
      if (choiceKey.current !== null && choiceKey.current !== loadKey) {
        setPickupPoints({});
        setSelectedId((id) => (METHODS.find((method) => method.id === id)?.pickupPoints ? null : id));
      }
      choiceKey.current = loadKey;
      setMethodsState('loading');
      const timer = setTimeout(() => {
        // A code that doesn't exist: no methods but the info box, and the error if the customer has left the field.
        if (!isExistingPostalCode(country, postalCode)) {
          setMethodsState('none');
          setHadMethods(false);
          setUnknownKey(loadKey);
          if (!postalCodeFocused.current) setErrors((current) => ({ ...current, postalCode: true }));
          return;
        }
        setMethodsState('shown');
        setHadMethods(true);
      }, METHODS_WAIT);
      return () => clearTimeout(timer);
    }
    // Editing (even an empty field): keep what's there. A load cut short goes back to the methods shown
    // before (if any).
    setMethodsState((current) => (current === 'loading' ? (hadMethods ? 'shown' : 'none') : current));
    return undefined;
    // hadMethods is only read for a load cut short.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadKey]);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  // Applied discount codes (DISCOUNT_CODES), the same on the cart step and the Delivery step; the Delivery step
  // gets the cart priced with them.
  const [discountCodes, setDiscountCodes] = useState([]);
  const discounts = { codes: discountCodes, onChange: setDiscountCodes };
  const pricing = priceCart(cart, discountCodes);
  const subtotal = pricing.total;
  const selected = METHODS.find((method) => method.id === selectedId);
  const pickupPoint = selected?.pickupPoints && pickupPoints[selected.id];

  // Left the field: a code that's filled in but incomplete or unknown shows the error; with an incomplete
  // or empty code, the methods for the old code go.
  const leavePostalCode = () => {
    postalCodeFocused.current = false;
    if (postalCode !== '' && (!complete || unknownKey === loadKey)) {
      setErrors((current) => ({ ...current, postalCode: true }));
    }
    if (complete || methodsState === 'none') return;
    setMethodsState('none');
    setHadMethods(false);
  };

  // Another country empties the postal code (as in Shopify checkout – a code is only valid in its country):
  // its errors go and the methods for the old code give way to the info box. The chosen method and point go
  // too – another country is another shipping zone with its own rates, so the customer always picks again.
  const changeCountry = (value) => {
    setCountry(value);
    setPostalCode('');
    setSelectedId(null);
    setPickupPoints({});
    setErrors({});
    setMethodsState('none');
    setHadMethods(false);
  };

  const changePostalCode = (value) => {
    setPostalCode(value);
    // A new postal code: the postal code and method errors go.
    setErrors({});
  };

  // A pickup method opens the pickup point app right away (Figma flow) and only becomes the chosen
  // method once a point is picked there. null clears the choice (variant 2: "Select different shipping method").
  const selectMethod = (id) => {
    const method = METHODS.find((item) => item.id === id);
    setErrors((current) => ({ ...current, method: false }));
    if (method?.pickupPoints && !(id === selectedId && pickupPoints[id])) {
      setModal({ methodId: id });
      return;
    }
    setSelectedId(id);
  };

  const choosePoint = (point) => {
    setPickupPoints((current) => ({ ...current, [modal.methodId]: point }));
    setSelectedId(modal.methodId);
    setModal(null);
  };

  // Closed without a point: what was chosen before stays (nothing, for the first choice – Figma 1.3).
  // From "Change", the point chosen before stays.
  const closeModal = () => setModal(null);

  // "Checkout" while the methods load: it waits for them (spinner, step locked – as Shopify
  // checkout does), then goes on by itself – to checkout, or to the error if the code or method isn't valid.
  const [continuing, setContinuing] = useState(false);
  useEffect(() => {
    if (!continuing || methodsState === 'loading') return;
    setContinuing(false);
    continueToCheckout();
    // Only when the methods are there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [continuing, methodsState]);
  // Leaving the step (back, closing the cart) stops waiting.
  useEffect(() => {
    setContinuing(false);
  }, [step, isCartOpen]);

  const continueToCheckout = () => {
    if (methodsState === 'loading') {
      setContinuing(true);
      return;
    }
    const valid = complete && isExistingPostalCode(country, postalCode);
    const found = {
      postalCode: !valid,
      // Shows once the methods are there (right away, or after they load).
      method: valid && !(selected && (!selected.pickupPoints || pickupPoint)),
    };
    if (found.postalCode || found.method) {
      // An incomplete or non-existent code: the methods for an old code go, the info box says what to do.
      if (found.postalCode) {
        setMethodsState('none');
        setHadMethods(false);
      }
      setErrors(found);
      setErrorKey((key) => (key ?? 0) + 1);
      return;
    }
    checkout();
  };

  const checkout = () => {
    setCartOpen(false);
    setCheckedOut(true);
  };

  // The cart always opens on the cart step – also after closing it on the Delivery step, which keeps
  // everything filled in for "Continue to delivery".
  const openCart = () => {
    setCheckedOut(false);
    setStep('cart');
    setCartOpen(true);
  };

  // After ADD_DELAY the product is in the cart and the cart opens (on the cart step).
  const [addingIds, setAddingIds] = useState([]);
  const addToCart = (product) => {
    if (addingIds.includes(product.id)) return;
    setAddingIds((current) => [...current, product.id]);
    setTimeout(() => {
      // A new product goes first, as in Shopify carts; more of one already in the cart keeps its place.
      setCart((current) =>
        current.some((item) => item.id === product.id)
          ? current.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
          : [{ ...product, quantity: 1 }, ...current],
      );
      setAddingIds((current) => current.filter((id) => id !== product.id));
      openCart();
    }, ADD_DELAY);
  };

  const delivery = settings.enabled;

  // Secondary checkout button (Checkout buttons settings), on the cart and the Delivery step: "Stay on page"
  // closes the cart. "Go to cart page" (only with Delivery off) and "Custom link" lead out of the prototype –
  // they do nothing here.
  const secondaryAction = () => {
    if (settings.secondaryAction === 'stay' || (delivery && settings.secondaryAction === 'cartPage')) {
      setCartOpen(false);
    }
  };

  return (
    // Design settings: the desktop cart width here, the rest on the cart. The corner radius also here, so the
    // demo store's product cards match the cart (TEMPORARY prototype choice – a real theme has its own).
    <div className="delivery-store" style={{ '--sf-slide-cart-width': `${settings.cartWidth}px`, ...cornerStyle(settings) }}>
      {/* TEMPORARY – not part of the design: prototype settings (same look as the other Candy Rack prototypes). */}
      <div className="prototype-bar">
        {/* Desktop only, like the postal code hint – the mobile bar has room for one setting. */}
        <div className="prototype-bar__ctrl prototype-bar__desktop">
          <span className="prototype-bar__label" id="prototype-transition">
            Step transition
          </span>
          <div className="prototype-bar__seg" role="group" aria-labelledby="prototype-transition">
            {TRANSITIONS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={transition === value}
                onClick={() => setTransition(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {/* First digits of the valid postal codes – the sample data of the suggestions (postalCode.js); any other
            code doesn't exist. Desktop only – the mobile bar has no room. */}
        <div className="prototype-bar__ctrl prototype-bar__desktop prototype-bar__hint">
          <span className="prototype-bar__label">Valid postal codes</span>
          <dl className="prototype-bar__codes">
            {SAMPLE_PREFIXES.map(({ country, prefixes }) => (
              <div key={country}>
                <dt>{country}</dt>
                <dd>{prefixes.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* The sample discount codes (DISCOUNT_CODES) – any other code is invalid. Desktop only. */}
        <div className="prototype-bar__ctrl prototype-bar__desktop prototype-bar__hint">
          <span className="prototype-bar__label">Discount codes</span>
          <dl className="prototype-bar__codes">
            <div>
              <dt>Product</dt>
              <dd>P10</dd>
            </div>
            <div>
              <dt>Order</dt>
              <dd>O10</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>FREE</dd>
            </div>
          </dl>
        </div>
        <div className="prototype-bar__ctrl">
          <span className="prototype-bar__label" id="prototype-variant">
            Variant
          </span>
          <div className="prototype-bar__seg" role="group" aria-labelledby="prototype-variant">
            {VARIANTS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={variant === value}
                onClick={() => setVariant(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="prototype-bar__ctrl prototype-bar__desktop">
          <span className="prototype-bar__label" id="prototype-point-layout">
            Layout
          </span>
          <div className="prototype-bar__seg" role="group" aria-labelledby="prototype-point-layout">
            {POINT_LAYOUTS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={pointLayout === value}
                onClick={() => setPointLayout(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="prototype-bar__ctrl prototype-bar__desktop">
          <span className="prototype-bar__label" id="prototype-radio">
            Radio button
          </span>
          <div className="prototype-bar__seg" role="group" aria-labelledby="prototype-radio">
            {RADIOS.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={radio === value} onClick={() => setRadio(value)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="prototype-bar__ctrl prototype-bar__desktop">
          <span className="prototype-bar__label" id="prototype-order-discounts">
            Order discounts
          </span>
          <div className="prototype-bar__seg" role="group" aria-labelledby="prototype-order-discounts">
            {SUBTOTAL_MODES.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={subtotalMode === value} onClick={() => setSubtotalMode(value)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="prototype-bar__ctrl prototype-bar__desktop">
          <span className="prototype-bar__label" id="prototype-selected-border">
            Selected border
          </span>
          <div className="prototype-bar__seg" role="group" aria-labelledby="prototype-selected-border">
            {SELECTED_BORDERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={selectedBorder === value}
                onClick={() => setSelectedBorder(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {/* Only with Design › Custom accent color on – without it the border is the text color at 40%. */}
        {settings.customAccent && (
          <div className="prototype-bar__ctrl prototype-bar__desktop">
            <span className="prototype-bar__label" id="prototype-accent-border">
              Accent border
            </span>
            <div className="prototype-bar__seg" role="group" aria-labelledby="prototype-accent-border">
              {ACCENT_BORDERS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={accentBorder === value}
                  onClick={() => setAccentBorder(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* After "Checkout": a stand-in for Shopify checkout – only the chosen shipping. */}
      <header className="store-header">
        <strong>{checkedOut ? 'Demo store checkout' : 'Demo store'}</strong>
        <button type="button" className="link-button" onClick={openCart}>
          {checkedOut ? 'Cart' : `Cart (${count})`}
        </button>
      </header>

      <main className="store-main">
        {checkedOut ? (
          <div className="store-checkout">
            {delivery && selected && (
              <section className="store-checkout__section">
                <h2 className="store-checkout__heading">Shipping method</h2>
                <ChosenShippingMethod
                  currency={CURRENCY}
                  method={selected}
                  pickupPoint={pickupPoint}
                  discountCodes={discountCodes}
                />
              </section>
            )}
            <button type="button" className="secondary-button" onClick={openCart}>
              Back to cart
            </button>
          </div>
        ) : (
          <div className="store-products">
            {PRODUCTS.map((product) => (
              <div key={product.id} className="store-product">
                <img className="store-product__image" src={product.image} alt="" />
                <div>
                  <div className="store-product__title">{product.title}</div>
                  <div className="muted">{formatMoney(product.price, CURRENCY)}</div>
                </div>
                {/* Loading: the label stays (invisible) so the button keeps its size, the spinner sits over it. */}
                <button
                  type="button"
                  className={`secondary-button${addingIds.includes(product.id) ? ' secondary-button--loading' : ''}`}
                  aria-busy={addingIds.includes(product.id)}
                  onClick={() => addToCart(product)}
                >
                  <span className="secondary-button__label">Add to cart</span>
                  <span className="secondary-button__spinner" style={{ '--spinner-icon': `url("${spinnerIcon}")` }} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <div className={`overlay${isCartOpen ? ' is-open' : ''}`} onClick={() => setCartOpen(false)} />
      <aside
        className={`slide-cart${isCartOpen ? ' is-open' : ''}`}
        style={designStyle(settings)}
        aria-label="Cart"
        aria-hidden={!isCartOpen}
      >
        <StepTransition
          step={delivery && step === 'delivery' && cart.length > 0 ? 'delivery' : 'cart'}
          transition={transition}
          open={isCartOpen}
          render={(shownStep) =>
            shownStep === 'delivery' ? (
              <DeliveryStep
                fullHeight
                postalCodeSuggestions
                methodsState={methodsState}
                settings={settings}
                currency={CURRENCY}
                pricing={pricing}
                subtotalMode={subtotalMode}
                discounts={discounts}
                countries={COUNTRIES}
                country={country}
                postalCode={postalCode}
                methods={METHODS}
                selectedId={selectedId}
                pickupPoint={pickupPoint}
                errors={errors}
                errorKey={errorKey}
                variant={variant}
                radio={radio}
                pointLayout={pointLayout}
                selectedBorder={selectedBorder}
                accentBorder={accentBorder}
                onCountryChange={changeCountry}
                onPostalCodeChange={changePostalCode}
                onPostalCodeFocus={() => {
                  postalCodeFocused.current = true;
                }}
                onPostalCodeBlur={leavePostalCode}
                onSelectMethod={selectMethod}
                onChangePickupPoint={() => setModal({ methodId: selectedId })}
                onBack={() => setStep('cart')}
                onClose={() => setCartOpen(false)}
                continuing={continuing}
                onContinue={continueToCheckout}
                onSecondary={secondaryAction}
              />
            ) : (
              // Figma 1.1: with Delivery on, the cart leads to the Delivery step instead of checkout.
              <SlideCart
                fullHeight
                items={cart}
                currency={CURRENCY}
                totalLabel={settings.totalTitle}
                totals={cartTotals(settings)}
                discounts={discounts}
                showDiscount
                note={delivery ? 'Shipping is calculated in the next step' : undefined}
                actions={
                  // With Delivery on, the primary button always goes to the Delivery step; with it off, to
                  // checkout (or the cart page – out of the prototype, so to checkout too).
                  <CheckoutButtons
                    settings={settings}
                    label={settings.cartButtonLabel.replaceAll(TOTAL_VARIABLE, formatMoney(subtotal, CURRENCY))}
                    onPrimary={delivery ? () => setStep('delivery') : checkout}
                    onSecondary={secondaryAction}
                  />
                }
                onQuantityChange={(id, quantity) =>
                  setCart((current) => current.map((item) => (item.id === id ? { ...item, quantity } : item)))
                }
                onRemove={(id) => setCart((current) => current.filter((item) => item.id !== id))}
                onClose={() => setCartOpen(false)}
              />
            )
          }
        />
      </aside>

      {modal && (
        <PickupPointModal
          method={METHODS.find((method) => method.id === modal.methodId)}
          selectedPointId={pickupPoints[modal.methodId]?.id}
          onChoose={choosePoint}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

renderStorefront(<Storefront />);
