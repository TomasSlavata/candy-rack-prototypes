# Slide cart delivery – to do

Everything still open for this prototype, to go through step by step. When an item is done, remove it
(the commit or PR says what was done). New open items go here too.

## Decisions (prototype)

These have a temporary switch in the prototype until the team picks one:

- [ ] **Variant: Grouped or Cards** – how a chosen shipping method shows; Grouped is the default (storefront
  prototype settings, the admin preview follows it).
- [ ] **Step transition** – Parallax (default), Slide, Slide over or Instant (storefront prototype settings).
- [ ] **Radio button** – checked with a checkmark (the Bundles radio button, Figma CR – Bundles 2043:9374, default)
  or with a dot (Delivery designs) (storefront prototype settings). The admin preview follows it.
- [ ] **Layout** – a chosen pickup point in place of the method's name and description with "Change" under it,
  all rows with the radio at the top ("New", default, Figma CR – Slide Cart 21480:2017, 21484:1667), or its own
  row with the pin under the method ("Old") (storefront prototype settings, the admin preview follows it).
- [ ] **Selected border** – the border of the selected shipping method card, 1px (default) or 1.5px (storefront
  prototype settings, the admin preview follows it).
- [ ] **Accent border** – with Custom accent color on, the selected shipping method card's border is the accent
  at 40, 60, 80 or 100% (default); without it the text color at 40% (storefront prototype settings, shown only
  with the accent on; the admin preview follows it).
- [ ] **Checkout buttons with Delivery: primary button label names** – with Delivery on, "Button label" becomes "Checkout button
  label" and "Cart button label" shows above it. Can confuse: the known field changes its name and place; "Cart
  button" reads like "Go to cart page"; the secondary button keeps "Button label". Proposals: A (recommended) – keep
  "Button label" (help text: "Goes to checkout. With Delivery on, shown in the Delivery step."), add "Delivery
  button label" under it (help text: "Shown in the cart with Delivery on, opens the Delivery step."); B – groups
  "In the cart" and "In the Delivery step", each with "Button label", the look fields shared under them. Kept as
  is for now.
- [ ] **Checkout buttons with Delivery: Delivery section and the buttons** – the Delivery step's buttons are set only in
  Checkout buttons. Idea: a "Checkout buttons" part in Delivery with "Edit checkout buttons", opening Checkout
  buttons with the preview on the Delivery step. (Mirroring the label in Delivery was tried and dropped: editable
  while Delivery is off, and the secondary button would still be missing.)

## Prototype – states and behavior to add

- [ ] **Valid postal code with no shipping methods** – ask the dev team whether it can happen. A design
  exists (not built): a box with a fixed text instead of the methods, turning into an error on Continue.
- [ ] **Postal code service down** – what the field and the suggestions do when the service doesn't answer.
- [ ] **Admin preview of the Delivery step** – rule: the merchant can simulate every state and text they can set,
  it doesn't have to work like production (e.g. any postal code shows the methods, from the first digit until
  it's deleted). Go through the states and texts to check nothing settable is missing (suggestions, skeleton,
  Continue waiting and step transitions aren't shown now).

## Questions for the dev / product team

- [ ] **Design › Inputs › Custom background color** – where it applies (off: no fill, whatever is behind shows;
  on: the color). On (white) by default – existing merchants with a non-white cart or footer background would get
  white fields after release; keep it off for them (as production today)? In the prototype: quantity stepper, Country, Postal code, the postal code suggestions
  (over the cart background when Transparent, as they lie over content) and an unchecked radio button. Not in
  the prototype, to apply in production too:
  - discount code input (footer) – today the Footer background color
  - variant selects (free gift, Cart block and Line item offers) – today hard-coded white
  - unchecked Terms and conditions checkbox – today hard-coded white

  Not for: shipping method cards, info and error boxes, "Select different shipping method", buttons, offer cards
  and other surfaces with their own Background color.

- [ ] **Postal code data** – which service gives the suggestions and checks that a code exists; what happens
  with codes the service doesn't know (the prototype treats them as invalid); overlap with browser autofill.
- [ ] **United States** – ZIP code and state (no sample data, no state field in the prototype).
- [ ] **Cart button label default** – while not changed it follows Delivery ("Checkout" / "Continue to
  delivery"). Should a saved "Checkout" of existing merchants count as not changed?
- [ ] **Postal code suggestions texts only in translations** – "Searching…" and "No matching postal codes" aren't
  in the slide cart settings (decided). Proposal: add them to the slide cart's wording metaobject (Translate & Adapt)
  with defaults translated via Localazy, so a store in another language doesn't show English. Note: the store's
  primary language can't be edited in Translate & Adapt – there the default is what customers see.
- [ ] **Delivery title size** – the Delivery step's title ("Delivery") takes Top bar › Font size, so the cart and
  the Delivery step look the same (the prototype has no Top bar settings: both use 20px, production's default).
- [ ] **Free gift price (production bug)** – on a free gift line the price before is in the text color at 70%
  opacity and the price ($0.00) is medium weight; both prices should have the same font weight. Fix later.
- [ ] **Free gift line layout** – not ideal yet (price in a column to the right of the name, at its top; the
  prototype copies production). Rework later.
- [ ] **Accessibility of errors** – link each error to its field (`aria-describedby`, `aria-invalid`) and
  announce it to screen readers.

## Design (Figma)

- [ ] **Error and info box together** – an invalid postal code shows "Enter a valid postal code" under the
  field and the info box with a similar text in Shipping method. Keep both?
- [ ] **Grouped variant, expanded state** – no design yet.
- [ ] **Card hover (Cards variant)** – 40% like a selected card (now) or a weaker 30%?
- [ ] **Secondary button defaults** – Figma: border `#C8CACC`, hover `#888A8C`. Production admin: `#A9AAAB`,
  hover `#282A2C`. The prototype uses the production values – align.
- [ ] **Info and Alert icons** – the Delivery step's info box ("Enter your postal code…") and error box ("Select
  a shipping method") use Info and Alert, which aren't on the Icons page (4.0 Icons, 2043:9319) yet – add them
  there (the prototype's `shared/storefront/images/info.svg`, `alert.svg`).
- [ ] **Spinner** – decided: Figma's Spinner component (an arc with round ends, 600ms a turn – 4 × 150ms, linear)
  and the label and the spinner cross-fade (150ms, with the background) in the Checkout and Apply buttons. The
  prototype does both. Production differs (a 2px ring with the top quarter transparent, 1s a turn, swapped without
  a fade) – tell the devs. In Figma, add the cross-fade to the buttons' Loading state.
- [ ] **Variables for the new designs** – once the prototype is approved, add Figma variables for the values
  below (the prototype uses temporary ones).

### Colors – derived from the Design settings

In Figma, colors are Semantic tokens aliasing Primitive tokens: a Design setting at an opacity
(e.g. `Text/Secondary` → `Text/70`). These prototype tokens have no variable yet; the prototype derives
them like the nearest existing one (`slide-cart-delivery/design.js`):

| Prototype token | Used for | Temporary value | Like |
|---|---|---|---|
| `--sf-color-option-border` | border of a shipping method card that isn't selected | Text color 20% | `Border/Secondary` |
| `--sf-color-bg-subtle` | info box, "Select different shipping method" | Text color 5% | `Bg/Thumbnail` |
| `--sf-color-skeleton` | loading skeleton bars | Text color 10% | `Bg/Tag` |

### New Design settings – no Figma variables yet

| Setting | Prototype token | Default |
|---|---|---|
| Inputs › Custom background color | `--sf-color-input-bg` | on (default): `#FFFFFF`; off: transparent |
| Custom accent color | `--sf-color-radio`, `--sf-color-input-border-focus`, `--sf-color-option-selected` | off: Text color (a selected card: Text color 40%); on: `#282A2C` |
| Checkmark color | `--sf-color-radio-icon` | `#FFFFFF` |
| Delivery › Shipping option › Background color | `--sf-color-option-bg` | `#FFFFFF` |

### Other values not in Figma yet

| Prototype token | Used for | Value |
|---|---|---|
| `--sf-shadow-popover` | postal code suggestions list | `0 4px 16px rgba(0, 0, 0, 0.12)` |
| `--sf-duration-skeleton` | one pulse of a loading skeleton | 1.6 s |
| `--sf-opacity-skeleton-dim` | skeleton at the low point of its pulse | 40% |
| `--sf-offset-step-under` | step transition "Parallax": how far the step underneath shifts | −25% |
| `--sf-shadow-step` | step transition: edge of the step on top | `-8px 0 24px rgba(0, 0, 0, 0.12)` |

### Corner radius of the Delivery step

Which `Rounding` kind each new element uses (agreed for the prototype, `--sf-corner-…` tokens):

| Element | Kind |
|---|---|
| Country select, Postal code | Text Input |
| Postal code suggestions list | Card |
| Shipping method cards, "Select different shipping method", info and error box | Card |
| Checkout, secondary button | Button |
| Back, close | Small Icon Button |
| Loading skeleton bars | Divider |
| Radio button | always round (not part of the scale) |

## Admin

- [ ] **Navigation order (changed from Figma "SC navigation")** – General (Design, Layout), Offers, Essentials,
  Features; Empty cart moved from General to the end of Essentials. Update Figma.
- [ ] **Delivery › Other methods label (new, not in Figma)** – Shipping option › "Other methods label", default
  "Select different shipping method" (Grouped variant: under the chosen method), with its own Font size (default
  14px), last in the section. Shipping
  option starts with Background color (as production's offer cards: the background before the font sizes).
  Postal code › Error message and Banners › Info text got shorter / more accurate help texts. Update Figma
  "37.1 Admin • Shipping Method".
- [ ] **Delivery › Country and postal code (changed from Figma)** – Country and Postal code are one section: Country
  label, Postal code label, Error message and one Font size for both labels and the error (as production's Terms
  and conditions: Text and Error message share one Font size). The field's typed text stays a fixed size (as the
  discount code field). Update Figma "37.1 Admin • Shipping Method".
- [ ] **Delivery › Banners (changed from Figma "Banner")** – the section holds both boxes above the methods: Info text
  (was Text), Error text (was Shipping method › Error message) and one Font size for both boxes (the error box had a
  fixed 14px). Shipping method keeps Title and Font size; Postal code › Error message stays with its field. Update
  Figma "37.1 Admin • Shipping Method".
- [ ] **Totals (renamed from "Total")** – the slide cart section is "Totals" in the prototype (navigation and card
  heading; the block for the Estimated total row stays "Total"). Production and its URL (`tab=total`) say "Total" –
  tell the dev team.
- [ ] **Preview states shown while editing (no Preview popover)** – decided: no Preview button, popover or band
  in any section; the prototype setting "Preview" and its variants are removed. The preview shows a state only
  while a setting seen in it is edited (a field focused or its color picker open) and goes back when editing ends –
  only what editing changed, so a state clicked in the preview stays. Going to another field always shows that
  field's state – the previous one goes in the same render, so nothing flickers; a field with no state of its own
  (e.g. a default color after a hover color) shows the preview as at first. Show border: turning it on shows where
  the border is seen, turning it off puts the preview back. The Cart / Delivery step a field picks stays (Totals,
  Checkout buttons). Leaving a section resets the preview to its default state. Per section:
  - Delivery: Error message and Country and postal code › Font size → postal code error; Info text → no postal code (info box); Error text → shipping
    method error; Banners font size → the info box unless an error box shows; Shipping option → the methods
    (Description and price font size: each method with a sample description, the preview's methods have none;
    Other methods label and its Font size: a method chosen);
    Change link → the pickup method chosen. Other states by clicking in the preview, as before.
  - Design: Error message color → stock error (Figma 10745:37042, Shopify's message as in production); Checkmark
    color → the Terms and conditions checkbox checked (even without T&C on); Accent color → the same and the
    quantity stepper as while typing in it.
  - Totals: Subtotal and discounts → order discount; Shipping value → no method chosen; Free shipping value → free
    shipping with a method chosen. **Production's "Show order discount in preview" checkbox is dropped** – tell
    the dev team.
  - Checkout buttons: the hover colors → that button as while hovered.
  - Discounts (all of production's settings, DiscountsCard): the title shows anyway; Input placeholder, Button
    (label, font size, default colors, border) → the field open; the hover colors → open, Apply as while hovered;
    Error message and its font size → open with the error; Tag › Font size → open with the ORDER10 tag. The section
    opens and closes with production's animation (height, 200ms ease-in-out, `--sf-duration-expand` – not in
    Figma yet), also when editing opens it. Collapsible discount field off: no title, the field always shows.
    Apply's default colors: the prototype's dark 282A2C (production's default is 2B2A2C).
  - Terms and conditions (only these settings): Required consent; its Error message (only when required, as in
    production) → the box unchecked with the error. As production's preview: the primary button with the box
    unchecked shows the error, checking the box clears it. Required consent off: only the text, no checkbox (as
    production). Assumed, to confirm: with Delivery on the box is on the cart step, so "Continue to delivery"
    checks it (production has only Checkout).
  - Rewards bar – the reward bar tiers prototype's card (RewardBarCard), with its tiers' Text before reward and
    Text after reward editable here. As production: the field holds the reward type's default (bold included) until
    it's changed; emptied, the default is the placeholder and the bar shows it. The editor keeps bold only (Bold
    button or ⌘B, Insert variable adds {{amount}}); italic, underline, strikethrough and link do nothing. Text before
    reward → the bar between the previous tier and this one (the cart's total if it's there); Text after reward →
    the bar at this tier's amount (the last tier's: all rewards reached; the others' held, as it otherwise shows
    only for a moment after unlocking). The prototype sets the total the bar shows (the cart's prices stay).
    Production's preview total is fixed, so there only "in progress" shows.
  - Cost: states can't be browsed without editing a field (e.g. to check the error box with the current texts,
    focus its field). Tried and dropped earlier: a Preview popover above the preview or in every section's
    heading, the grey Preview band (production), an icon or tertiary button on the Totals heading, a grey box.

  Offers in the preview (decided): remove "Show line item offers in preview" and
  "Show embedded block offers in preview". On another section, an offer placement (Line item, Free gifts, Cart
  block) shows in the preview only if it has an active offer (the green dot in the navigation), like the other
  sections show only when on; on its own section it always shows, and leaving it hides it again if none is active.
  Built: the preview cart, offers and images are production's (PreviewCard): Day Cream, the free gift "Hand Cream •
  samples" (badge Free, $4.99 → $0.00), the line item offer "Gift Packaging" and the cart block offers Lip Balm and
  Night Cream (carousel). The offer pages have only a header as in production (offers: active count, Create offer
  / Manage offers, the "no active offers" banner) – their settings aren't in the prototype; Terms and conditions
  has only the settings above (no Text and Font size yet). TEMPORARY: "Active offer (prototype only)" on an offer page stands in
  for an active offer and applies at once; Turn on / Turn off of the features is confirmed in the save bar (Save /
  Discard), like the settings. Both kept in the browser (`slide-cart-delivery:sections`). Assumed, to confirm:
  Rewards bar and Terms and conditions follow the same rule as offers – shown when on, and always on their own
  section.
  Not in Figma yet: the offer badge's red (`--sf-color-badge-offer`, production's default #D2280A).
- [x] **Discounts in the admin previews** – as in production (candyrack repo, SlideCartSettings › DiscountInput and
  FooterSubtotalSection): Apply always shows the error, no code is checked; editing a setting seen with an order
  discount (Totals' Subtotal and discounts, Discounts' Tag) adds the fixed ORDER10 (−1.50, not a percentage) as a tag and a row under Subtotal; the tag's remove does nothing.
  The storefront keeps the working sample codes P10, O10 and FREE.
- [ ] **Discounts in the Delivery step** – tested in Shopify checkout (P10 + O10 + FREE). Done: the free shipping
  code shows under Shipping once a method is chosen; a method card shows the struck price above "FREE",
  the summary the struck price and "FREE" side by side (Figma 2.3 Footer), the checkout stand-in after Checkout
  the struck price above "FREE". To decide
  (proposals):
  - order discounts in the summary – prototype setting "Order discounts" (TEMPORARY, `SUBTOTAL_MODE_KEY`):
    "Code rows" (A) – Subtotal after product discounts, as on the cart step, with a row for each order code under it
    (Figma 2.3 Footer); "In subtotal" (C) – Subtotal after all discounts, no code rows. Pick one, then remove the
    other and the switch. Both follow Show subtotal and discounts;
  - done: a Savings row (product + order + free shipping on the chosen method) above Estimated total, as in the
    cart, following Show savings – check with the team;
  - done: the "FREE" text as a setting – Delivery › Total › Free shipping value (default "FREE");
  - a method that's already free keeps the code, shows "FREE" without a struck price (Shopify removes a free shipping
    code for free in-store pickup). Dev team: does a free shipping code apply to pickup points, any rate limit?
- [ ] **Texts not in the settings** – "Searching…", "No matching postal codes" (and the fixed text of the
  no-methods state, if built). Should merchants be able to change them?
- [ ] **Page actions** – production has Preview, More actions and Deactivate; the prototype has
  Restore to defaults.
- [ ] **Slide cart navigation** – production rows are 36 px with a medium label; Polaris ActionList can't
  do that (32 px, regular).

## Known limits of the prototype (no action needed unless they matter)

- Custom CSS (Design) is only a field, not applied.
- The pickup point app is a rough mock of Globe (no map on phones, made-up points).
- Slide cart sections other than Design, Checkout buttons and Delivery have no page.
- `FontSizeField` exists twice (`shared/custom` and the rewards bar's `AppearanceSection.jsx`).

## Git

- [ ] Push `prototype/slide-cart-delivery` and open a pull request (local commits only so far).
