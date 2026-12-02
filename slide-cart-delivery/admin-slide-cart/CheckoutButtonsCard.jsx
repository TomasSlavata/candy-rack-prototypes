import {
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
  BORDER_WIDTH,
  DEFAULT_SETTINGS,
  FONT_SIZE,
  MAX_LENGTH,
  checkoutButtonDefault,
} from '../settings.js';

// TEMPORARY: how actions that Delivery makes unavailable show, until one is picked – the switch is in the
// admin navigation (main.jsx, ACTIONS_VARIANT_KEY):
//   'radio'       – they aren't shown (as elsewhere in Candy Rack): the primary button has a single
//                   "Go to Delivery step" radio button, the secondary one no "Go to cart page"
//   'allDisabled' – all actions shown, the unavailable ones disabled (primary and secondary)
//   'noAction'    – the primary button has no Button action at all; the secondary one as with 'radio'
export const ACTIONS_VARIANT_KEY = 'slide-cart-delivery:actions-variant';
export const ACTIONS_VARIANTS = [
  { label: 'Single radio button', value: 'radio' },
  { label: 'All actions', value: 'allDisabled' },
  { label: 'No Button action', value: 'noAction' },
];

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
export function CheckoutButtonsCard({ settings, onChange }) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  const delivery = settings.enabled;

  const [actionsVariant] = usePersistentState(ACTIONS_VARIANT_KEY, 'radio');
  const allActions = actionsVariant === 'allDisabled';
  // A cart page action saved before Delivery was turned on counts as "Stay on page" while it's on.
  const secondaryAction = delivery && settings.secondaryAction === 'cartPage' ? 'stay' : settings.secondaryAction;

  return (
    // Sections split by a full-width divider, as in production.
    <Card padding="0">
      <Box padding="400">
        <BlockStack gap="400">
          <Text as="h2" variant="headingSm">
            Checkout buttons
          </Text>
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Primary button
          </Text>
          {delivery && actionsVariant === 'noAction' ? null : delivery ? (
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
          <TextField
            label="Button label"
            // Not edited yet: the default for the Delivery state as the value (as in production); cleared: as
            // the placeholder.
            value={settings.checkoutButtonLabel ?? checkoutButtonDefault(settings)}
            maxLength={MAX_LENGTH.checkoutButtonLabel}
            showCharacterCount
            placeholder={checkoutButtonDefault(settings)}
            helpText="Use the {{total}} variable to display the estimated total."
            autoComplete="off"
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
