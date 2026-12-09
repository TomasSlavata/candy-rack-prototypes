import { BlockStack, Box, Button, Card, Checkbox, Divider, InlineStack, Text, TextField, Tooltip } from '@shopify/polaris';
import { HideIcon, ViewIcon } from '@shopify/polaris-icons';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { usePersistentState } from '../../shared/usePersistentState.js';
import {
  DEFAULT_SETTINGS,
  FONT_SIZE,
  MAX_LENGTH,
  PREVIEW_CONTROL_DEFAULT,
  PREVIEW_CONTROL_KEY,
  SHIPPING_SETTINGS_DEFAULT,
  SHIPPING_SETTINGS_KEY,
} from '../settings.js';
import { Field, SHIPPING_FIELDS } from './DeliveryCard.jsx';

// Totals section of the slide cart settings ("Total" in production, slide-cart-settings?tab=total), changed: renamed
// "Totals" (it holds several rows); the section is no longer turned on and off as a whole – the total can be shown
// or hidden like the subtotal and the savings.
//   previewDiscount, onPreviewDiscountChange – "Show order discount in preview" (not a setting, as in production):
//   the previews get the fixed ORDER10 order discount
//   onPreviewStep('cart' | 'delivery') – a field got focus: the preview shows the step with its row (Shipping:
//   the Delivery step, the others: the cart step)
export function TotalCard({ settings, onChange, previewDiscount, onPreviewDiscountChange, onPreviewStep = () => {} }) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  // TEMPORARY: Totals variant "In Totals" (settings.js) – the Shipping row's texts are here, with Delivery on.
  const [shippingSettings] = usePersistentState(SHIPPING_SETTINGS_KEY, SHIPPING_SETTINGS_DEFAULT);
  const showShipping = shippingSettings === 'total' && settings.enabled;
  const showCart = () => onPreviewStep('cart');
  // TEMPORARY: where "Show order discount in preview" is (Preview variant, settings.js).
  const [previewControl] = usePersistentState(PREVIEW_CONTROL_KEY, PREVIEW_CONTROL_DEFAULT);
  // Preview options on a grey band, as in production – at the bottom of the card or in Subtotal and discounts.
  const previewBand = (
    <Box padding="400" background="bg-surface-secondary">
      <BlockStack gap="200">
        <Text as="h3" variant="bodyMd" fontWeight="medium">
          Preview
        </Text>
        <Checkbox label="Show order discount in preview" checked={previewDiscount} onChange={onPreviewDiscountChange} />
      </BlockStack>
    </Box>
  );
  const previewDiscountLabel = previewDiscount ? 'Hide order discount in preview' : 'Show order discount in preview';
  // An eye shows the order discount in the preview; while it's shown, a crossed-out eye hides it. The label wraps
  // on narrow screens and in longer translations.
  const previewButton = (
    <InlineStack align="start">
      <Button
        variant={previewControl === 'button' ? undefined : 'tertiary'}
        icon={previewDiscount ? HideIcon : ViewIcon}
        onClick={() => onPreviewDiscountChange(!previewDiscount)}
      >
        {previewDiscountLabel}
      </Button>
    </InlineStack>
  );
  // The grey box (inside the section's padding) with the checkbox or the tertiary button.
  const previewCheckboxBox = (
    <Box padding="300" background="bg-surface-secondary" borderRadius="200">
      <Checkbox label="Show order discount in preview" checked={previewDiscount} onChange={onPreviewDiscountChange} />
    </Box>
  );
  const previewButtonBox = (
    <Box padding="200" background="bg-surface-secondary" borderRadius="200">
      {previewButton}
    </Box>
  );
  const previewTop = previewControl === 'boxTop' || previewControl === 'boxTopTertiary';
  const totalsHeading = (
    <Text as="h2" variant="headingSm">
      Totals
    </Text>
  );
  const subtotalHeading = (
    <Text as="h3" variant="bodyMd" fontWeight="medium">
      Subtotal and discounts
    </Text>
  );
  const title = (key, label) => (
    <TextField
      label={label}
      value={settings[key]}
      maxLength={MAX_LENGTH[key]}
      showCharacterCount
      placeholder={DEFAULT_SETTINGS[key]}
      autoComplete="off"
      onChange={set(key)}
      onFocus={showCart}
    />
  );
  const fontSize = (key) => <FontSizeField label="Font size" value={settings[key]} {...FONT_SIZE} onChange={set(key)} />;

  return (
    // Sections split by full-width dividers, as in production; in the order of the rows in the slide cart.
    <Card padding="0">
      {/* At the top: the order discount also shows Savings, not just Subtotal and discounts – so the box sits
          under the heading, split from Subtotal and discounts by a divider like the other sections. */}
      {previewTop && (
        <>
          <Box padding="400">
            <BlockStack gap="400">
              {totalsHeading}
              {previewControl === 'boxTop' ? previewCheckboxBox : previewButtonBox}
            </BlockStack>
          </Box>
          <Divider />
        </>
      )}
      <Box padding="400">
        <BlockStack gap="400">
          {!previewTop && totalsHeading}
          {previewControl === 'icon' ? (
            // An eye shows the order discount in the preview; while it's shown, a crossed-out eye hides it.
            <InlineStack align="space-between" blockAlign="center">
              {subtotalHeading}
              {/* Wide: the default (200px) wraps the label onto two lines. */}
              <Tooltip content={previewDiscountLabel} width="wide">
                <Button
                  variant="tertiary"
                  icon={previewDiscount ? HideIcon : ViewIcon}
                  accessibilityLabel={previewDiscountLabel}
                  onClick={() => onPreviewDiscountChange(!previewDiscount)}
                />
              </Tooltip>
            </InlineStack>
          ) : (
            subtotalHeading
          )}
          <Checkbox label="Show subtotal and discounts" checked={settings.showSubtotal} onChange={set('showSubtotal')} />
          {settings.showSubtotal && (
            <>
              {title('subtotalTitle', 'Subtotal title')}
              {fontSize('subtotalFontSize')}
            </>
          )}
          {previewControl === 'box' && previewCheckboxBox}
          {(previewControl === 'button' || previewControl === 'tertiary') && previewButton}
          {previewControl === 'boxTertiary' && previewButtonBox}
        </BlockStack>
      </Box>
      {previewControl === 'section' && previewBand}
      <Divider />
      {showShipping && (
        <>
          <Box padding="400">
            <BlockStack gap="400">
              <Text as="h3" variant="bodyMd" fontWeight="medium">
                Shipping
              </Text>
              {SHIPPING_FIELDS.map((field) => (
                <Field
                  key={field.key}
                  field={field}
                  value={settings[field.key]}
                  onChange={set(field.key)}
                  onFocus={() => onPreviewStep('delivery')}
                />
              ))}
            </BlockStack>
          </Box>
          <Divider />
        </>
      )}
      <Box padding="400">
        <BlockStack gap="400">
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Savings
          </Text>
          <Checkbox label="Show savings" checked={settings.showSavings} onChange={set('showSavings')} />
          {settings.showSavings && (
            <>
              {title('savingsTitle', 'Savings title')}
              {fontSize('savingsFontSize')}
            </>
          )}
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Total
          </Text>
          <Checkbox label="Show total" checked={settings.showTotal} onChange={set('showTotal')} />
          {settings.showTotal && (
            <>
              {title('totalTitle', 'Total title')}
              {fontSize('totalFontSize')}
            </>
          )}
        </BlockStack>
      </Box>
      {previewControl === 'band' && (
        <>
          <Divider />
          {previewBand}
        </>
      )}
    </Card>
  );
}
