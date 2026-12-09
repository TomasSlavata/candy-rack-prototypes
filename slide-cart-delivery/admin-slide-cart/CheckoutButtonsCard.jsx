import {
  Banner,
  BlockStack,
  Box,
  Card,
  Checkbox,
  ChoiceList,
  Divider,
  InlineGrid,
  Select,
  Text,
  TextField,
} from '@shopify/polaris';
import { ColorField } from '../../shared/custom/ColorField.jsx';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { usePersistentState } from '../../shared/usePersistentState.js';
import {
  ACTIONS_VARIANT_DEFAULT,
  ACTIONS_VARIANT_KEY,
  BORDER_WIDTH,
  DEFAULT_SETTINGS,
  FONT_SIZE,
  MAX_LENGTH,
  checkoutButtonDefault,
} from '../settings.js';

// Two colors side by side: default and hover (as in production).
function ColorPair({ settings, set, prefix, label }) {
  return (
    <InlineGrid columns={2} gap="400">
      <ColorField label={`${label} default color`} value={settings[prefix]} onChange={set(prefix)} />
      <ColorField label={`${label} hover color`} value={settings[`${prefix}Hover`]} onChange={set(`${prefix}Hover`)} />
    </InlineGrid>
  );
}

// "Show border" and, when on, its width and colors (as the production secondary button).
function BorderFields({ settings, set, prefix }) {
  return (
    <BlockStack gap="400">
      <Checkbox label="Show border" checked={settings[`${prefix}Border`]} onChange={set(`${prefix}Border`)} />
      {settings[`${prefix}Border`] && (
        <>
          <FontSizeField
            label="Border width"
            value={settings[`${prefix}BorderWidth`]}
            {...BORDER_WIDTH}
            onChange={set(`${prefix}BorderWidth`)}
          />
          <InlineGrid columns={2} gap="400">
            <ColorField
              label="Border default color"
              value={settings[`${prefix}BorderColor`]}
              onChange={set(`${prefix}BorderColor`)}
            />
            <ColorField
              label="Border hover color"
              value={settings[`${prefix}BorderHover`]}
              onChange={set(`${prefix}BorderHover`)}
            />
          </InlineGrid>
        </>
      )}
    </BlockStack>
  );
}

// Checkout buttons section of the slide cart settings (as in production, slide-cart-settings?tab=checkoutButtons),
// with what Delivery changes: with Delivery on, the primary button always goes to the Delivery step (the other
// actions aren't shown) and the secondary button can't go to the cart page (not shown either); a shown secondary
// button is on the Delivery step too (no setting to hide it there). The look applies to the Delivery step's
// buttons too.
// Variant "Separate buttons": with Delivery on, the primary button has two labels – the cart's own button and
// the checkout button (on the Delivery step) – and no Button action.
//   onPreviewStep('cart' | 'delivery') – a label field got focus: the preview shows the step with that button
export function CheckoutButtonsCard({ settings, onChange, onPreviewStep = () => {} }) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  const delivery = settings.enabled;

  const [actionsVariant] = usePersistentState(ACTIONS_VARIANT_KEY, ACTIONS_VARIANT_DEFAULT);
  const allActions = actionsVariant === 'allDisabled';
  const separate = delivery && actionsVariant === 'separate';
  const showCart = () => onPreviewStep('cart');
  // A dismissed banner stays dismissed for this viewer (not a setting – it isn't saved with the page).
  const [bannerDismissed, setBannerDismissed] = usePersistentState('slide-cart-delivery:checkout-banner-dismissed', false);
  // A cart page action saved before Delivery was turned on counts as "Stay on page" while it's on.
  const secondaryAction = delivery && settings.secondaryAction === 'cartPage' ? 'stay' : settings.secondaryAction;

  return (
    // Sections split by a full-width divider, as in production.
    <Card padding="0">
      <Box padding="400">
        <BlockStack gap="400">
          <BlockStack gap="300">
            <Text as="h2" variant="headingSm">
              Checkout buttons
            </Text>
            {/* "Separate buttons": no Button action with Delivery on – the saved action isn't changed, it applies
                again when Delivery is turned off. */}
            {separate && !bannerDismissed && (
              <Banner tone="info" onDismiss={() => setBannerDismissed(true)}>
                With Delivery on, customers go from the cart to the Delivery step and from there to checkout.
              </Banner>
            )}
          </BlockStack>
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Primary button
          </Text>
          {separate ? null : delivery && actionsVariant === 'noAction' ? null : delivery ? (
            <ChoiceList
              title="Button action"
              choices={[
                { label: 'Go to Delivery step', value: 'delivery' },
                ...(allActions
                  ? [
                      { label: 'Go to checkout', value: 'checkout', disabled: true },
                      { label: 'Go to cart page', value: 'cartPage', disabled: true },
                    ]
                  : []),
              ]}
              selected={['delivery']}
              onChange={() => {}}
            />
          ) : (
            <ChoiceList
              title="Button action"
              choices={[
                { label: 'Go to checkout', value: 'checkout' },
                { label: 'Go to cart page', value: 'cartPage' },
              ]}
              selected={[settings.primaryAction]}
              onChange={([value]) => set('primaryAction')(value)}
            />
          )}
          {separate && (
            <TextField
              label="Cart button label"
              value={settings.deliveryButtonLabel}
              maxLength={MAX_LENGTH.deliveryButtonLabel}
              showCharacterCount
              placeholder={DEFAULT_SETTINGS.deliveryButtonLabel}
              helpText="Shown in the cart, opens the Delivery step. Use the {{total}} variable to display the estimated total."
              autoComplete="off"
              onFocus={showCart}
              onChange={set('deliveryButtonLabel')}
            />
          )}
          <TextField
            label={separate ? 'Checkout button label' : 'Button label'}
            // Not edited yet: the default for the Delivery state as the value (as in production); cleared: as
            // the placeholder.
            value={settings.checkoutButtonLabel ?? checkoutButtonDefault(settings, actionsVariant)}
            maxLength={MAX_LENGTH.checkoutButtonLabel}
            showCharacterCount
            placeholder={checkoutButtonDefault(settings, actionsVariant)}
            helpText={
              separate
                ? 'Shown in the Delivery step, goes to checkout. Use the {{total}} variable to display the estimated total.'
                : 'Use the {{total}} variable to display the estimated total.'
            }
            autoComplete="off"
            onFocus={() => onPreviewStep(separate ? 'delivery' : 'cart')}
            onChange={set('checkoutButtonLabel')}
          />
          <FontSizeField label="Font size" value={settings.primaryFontSize} {...FONT_SIZE} onChange={set('primaryFontSize')} />
          <ColorPair settings={settings} set={set} prefix="primaryBg" label="Background" />
          <ColorPair settings={settings} set={set} prefix="primaryText" label="Text" />
          <BorderFields settings={settings} set={set} prefix="primary" />
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Secondary button
          </Text>
          <Checkbox
            label="Show secondary button"
            checked={settings.secondaryShow}
            onChange={set('secondaryShow')}
          />
          {settings.secondaryShow && (
            <>
              <Select
                label="Style"
                options={[
                  { label: 'Button', value: 'button' },
                  { label: 'Link', value: 'link' },
                ]}
                value={settings.secondaryStyle}
                onChange={set('secondaryStyle')}
              />
              <ChoiceList
                title="Button action"
                // With Delivery on, "Go to cart page" isn't shown – or is disabled and last, under the available
                // actions as with the primary button (variant "All actions").
                choices={
                  delivery
                    ? [
                        { label: 'Stay on page', value: 'stay' },
                        { label: 'Custom link', value: 'link' },
                        ...(allActions ? [{ label: 'Go to cart page', value: 'cartPage', disabled: true }] : []),
                      ]
                    : [
                        { label: 'Stay on page', value: 'stay' },
                        { label: 'Go to cart page', value: 'cartPage' },
                        { label: 'Custom link', value: 'link' },
                      ]
                }
                selected={[secondaryAction]}
                onChange={([value]) => set('secondaryAction')(value)}
              />
              {secondaryAction === 'link' && (
                <TextField
                  label="Link"
                  type="url"
                  placeholder="https://"
                  value={settings.secondaryUrl}
                  autoComplete="off"
                  onChange={set('secondaryUrl')}
                />
              )}
              <TextField
                label="Button label"
                value={settings.secondaryLabel}
                onFocus={showCart}
                maxLength={MAX_LENGTH.secondaryLabel}
                showCharacterCount
                placeholder={DEFAULT_SETTINGS.secondaryLabel}
                autoComplete="off"
                onChange={set('secondaryLabel')}
              />
              {settings.secondaryStyle === 'button' && (
                <ColorPair settings={settings} set={set} prefix="secondaryBg" label="Background" />
              )}
              <ColorPair settings={settings} set={set} prefix="secondaryText" label="Text" />
              {settings.secondaryStyle === 'button' && <BorderFields settings={settings} set={set} prefix="secondary" />}
            </>
          )}
        </BlockStack>
      </Box>
    </Card>
  );
}
