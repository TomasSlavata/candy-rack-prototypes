import { BlockStack, Box, Card, Checkbox, Divider, Text, TextField } from '@shopify/polaris';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { usePersistentState } from '../../shared/usePersistentState.js';
import { DEFAULT_SETTINGS, FONT_SIZE, MAX_LENGTH, SHIPPING_SETTINGS_DEFAULT, SHIPPING_SETTINGS_KEY } from '../settings.js';
import { Field, SHIPPING_FIELDS } from './DeliveryCard.jsx';

// Total section of the slide cart settings (as in production slide-cart-settings?tab=total), changed: the section
// is no longer turned on and off as a whole – the total can be shown or hidden like the subtotal and the savings.
//   previewDiscount, onPreviewDiscountChange – "Show order discount in preview" (not a setting, as in production)
//   onPreviewStep('cart' | 'delivery') – a field got focus: the preview shows the step with its row (Shipping:
//   the Delivery step, the others: the cart step)
export function TotalCard({ settings, onChange, previewDiscount, onPreviewDiscountChange, onPreviewStep = () => {} }) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  // TEMPORARY: Shipping settings variant "In Total" (settings.js) – the Shipping row's texts are here, with Delivery on.
  const [shippingSettings] = usePersistentState(SHIPPING_SETTINGS_KEY, SHIPPING_SETTINGS_DEFAULT);
  const showShipping = shippingSettings === 'total' && settings.enabled;
  const showCart = () => onPreviewStep('cart');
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
      <Box padding="400">
        <BlockStack gap="400">
          <Text as="h2" variant="headingSm">
            Total
          </Text>
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Subtotal and discounts
          </Text>
          <Checkbox label="Show subtotal and discounts" checked={settings.showSubtotal} onChange={set('showSubtotal')} />
          {settings.showSubtotal && (
            <>
              {title('subtotalTitle', 'Subtotal title')}
              {fontSize('subtotalFontSize')}
            </>
          )}
        </BlockStack>
      </Box>
      <Divider />
      {showShipping && (
        <>
          <Box padding="400">
            <BlockStack gap="400">
              <BlockStack gap="100">
                <Text as="h3" variant="bodyMd" fontWeight="medium">
                  Shipping
                </Text>
                <Text as="p" tone="subdued">
                  Shown in the Delivery step.
                </Text>
              </BlockStack>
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
      <Divider />
      {/* Preview options on a grey band, as in production. */}
      <Box padding="400" background="bg-surface-secondary">
        <BlockStack gap="200">
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Preview
          </Text>
          <Checkbox label="Show order discount in preview" checked={previewDiscount} onChange={onPreviewDiscountChange} />
        </BlockStack>
      </Box>
    </Card>
  );
}
