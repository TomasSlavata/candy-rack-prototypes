import { BlockStack, Box, Card, Checkbox, Divider, InlineStack, Link, Text, TextField } from '@shopify/polaris';
import { ColorField } from '../../shared/custom/ColorField.jsx';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { CART_WIDTH, CORNER_RADIUS } from '../settings.js';

// Design section of the slide cart settings (Figma 15192:26699, as in production slide-cart-settings?tab=design):
// the look of the whole slide cart – also the Delivery step. Custom CSS is only a field here (not applied).
//   onFieldEditing(key, editing) – editing a field starts (true) / ends (false): the preview can show the state the
//   field is seen in (e.g. Error message color – the stock error)
export function DesignCard({ settings, onChange, previewAction, onFieldEditing = () => {} }) {
  const editing = (key) => ({ onFocus: () => onFieldEditing(key, true), onBlur: () => onFieldEditing(key, false) });
  const set = (key) => (value) => onChange({ ...settings, [key]: value });

  return (
    // Sections split by full-width dividers, as in production.
    <Card padding="0">
      <Box padding="400">
        <BlockStack gap="400">
          {/* TEMPORARY: the Preview popover (variant "Preview popover in every section"). */}
          <InlineStack align="space-between" blockAlign="center">
            <Text as="h2" variant="headingSm">
              Design
            </Text>
            {previewAction}
          </InlineStack>
          <FontSizeField label="Desktop cart width" value={settings.cartWidth} {...CART_WIDTH} onChange={set('cartWidth')} />
          <ColorField label="Background color" value={settings.backgroundColor} onChange={set('backgroundColor')} />
          <ColorField label="Text color" value={settings.textColor} onChange={set('textColor')} />
          <BlockStack gap="100">
            <ColorField
              label="Error message color"
              value={settings.errorColor}
              onChange={set('errorColor')}
              {...editing('errorColor')}
            />
            <Text as="p" tone="subdued">
              Appears when a customer adds more items than are in stock.
            </Text>
          </BlockStack>
          <BlockStack gap="100">
            <ColorField
              label="Checkmark color"
              value={settings.checkmarkColor}
              onChange={set('checkmarkColor')}
              {...editing('checkmarkColor')}
            />
            <Text as="p" tone="subdued">
              Used for checked checkboxes and radio buttons.
            </Text>
          </BlockStack>
          {/* The accent: checked checkboxes and radio buttons, selected options and fields being typed in. */}
          <Checkbox
            label="Custom accent color"
            helpText="Used for checkboxes, radio buttons, and input fields."
            checked={settings.customAccent}
            onChange={set('customAccent')}
          />
          {settings.customAccent && (
            <ColorField
              label="Accent color"
              value={settings.accentColor}
              onChange={set('accentColor')}
              {...editing('accentColor')}
            />
          )}
          <FontSizeField
            label="Corner radius"
            value={settings.cornerRadius}
            {...CORNER_RADIUS}
            unit="%"
            onChange={set('cornerRadius')}
          />
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          {/* Inputs, selects, the quantity stepper, unchecked checkboxes and radio buttons (see TODO.md). */}
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Inputs
          </Text>
          <Checkbox
            label="Custom background color"
            checked={settings.customInputBackground}
            onChange={set('customInputBackground')}
          />
          {settings.customInputBackground && (
            <ColorField
              label="Background color"
              value={settings.inputBackgroundColor}
              onChange={set('inputBackgroundColor')}
            />
          )}
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Footer
          </Text>
          <ColorField label="Background color" value={settings.footerBackground} onChange={set('footerBackground')} />
          <Checkbox label="Show divider" checked={settings.footerDivider} onChange={set('footerDivider')} />
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        {/* Not applied in the prototype – only the field. */}
        <TextField
          label="Custom CSS"
          value={settings.customCss}
          multiline={5}
          monospaced
          autoComplete="off"
          helpText={
            <>
              Add custom CSS for the slide cart only. {/* The help article isn't part of the prototype. */}
              <Link>Learn more</Link>
            </>
          }
          onChange={set('customCss')}
        />
      </Box>
    </Card>
  );
}
