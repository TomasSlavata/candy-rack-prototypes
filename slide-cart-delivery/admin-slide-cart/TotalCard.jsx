import { BlockStack, Box, Card, Checkbox, Divider, Text, TextField } from '@shopify/polaris';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { DEFAULT_SETTINGS, FONT_SIZE, MAX_LENGTH } from '../settings.js';
import { Field, SHIPPING_FIELDS } from './DeliveryCard.jsx';

// Totals section of the slide cart settings ("Total" in production, slide-cart-settings?tab=total), changed: renamed
// "Totals" (it holds several rows); the section is no longer turned on and off as a whole – the total can be shown
// or hidden like the subtotal and the savings.
//   onPreviewStep('cart' | 'delivery') – a field got focus: the preview shows the step with its row (Shipping:
//   the Delivery step, the others: the cart step)
//   onFieldEditing(key, editing) – editing a field starts (true) / ends (false): the preview can show the state the
//   field is seen in
export function TotalCard({
  settings,
  onChange,
  onPreviewStep = () => {},
  onFieldEditing = () => {},
}) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  // The Shipping row's texts, with Delivery on.
  const showShipping = settings.enabled;
  const showCart = () => onPreviewStep('cart');
  const totalsTitle = (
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
      onFocus={() => {
        showCart();
        onFieldEditing(key, true);
      }}
      onBlur={() => onFieldEditing(key, false)}
    />
  );
  const fontSize = (key) => (
    <FontSizeField
      label="Font size"
      value={settings[key]}
      {...FONT_SIZE}
      onChange={set(key)}
      onFocus={() => onFieldEditing(key, true)}
      onBlur={() => onFieldEditing(key, false)}
    />
  );

  return (
    // Sections split by full-width dividers, as in production; in the order of the rows in the slide cart.
    <Card padding="0">
      <Box padding="400">
        <BlockStack gap="400">
          {totalsTitle}
          {subtotalHeading}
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
              <Text as="h3" variant="bodyMd" fontWeight="medium">
                Shipping
              </Text>
              {SHIPPING_FIELDS.map((field) => (
                <Field
                  key={field.key}
                  field={field}
                  value={settings[field.key]}
                  onChange={set(field.key)}
                  onFocus={() => {
                    onPreviewStep('delivery');
                    onFieldEditing(field.key, true);
                  }}
                  onBlur={() => onFieldEditing(field.key, false)}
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
    </Card>
  );
}
