import { BlockStack, Box, Card, Checkbox, ChoiceList, Divider, Link, Text, TextField } from '@shopify/polaris';
import { ColorField } from '../../shared/custom/ColorField.jsx';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { CART_WIDTH, CORNER_RADIUS } from '../settings.js';

// Design section of the slide cart settings (Figma 15192:26699, as in production slide-cart-settings?tab=design):
// the look of the whole slide cart – also the Delivery step. Custom CSS is only a field here (not applied).
export function DesignCard({ settings, onChange }) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });

  return (
    // Sections split by full-width dividers, as in production.
    <Card padding="0">
      <Box padding="400">
        <BlockStack gap="400">
          <Text as="h2" variant="headingSm">
            Design
          </Text>
          <FontSizeField label="Desktop cart width" value={settings.cartWidth} {...CART_WIDTH} onChange={set('cartWidth')} />
          <ColorField label="Background color" value={settings.backgroundColor} onChange={set('backgroundColor')} />
          <ColorField label="Text color" value={settings.textColor} onChange={set('textColor')} />
          <BlockStack gap="100">
            <ColorField label="Error message color" value={settings.errorColor} onChange={set('errorColor')} />
            <Text as="p" tone="subdued">
              Appears when a customer adds more items than are in stock.
            </Text>
          </BlockStack>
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
          <ChoiceList
            title="Background color"
            choices={[
              { label: 'Transparent', value: 'transparent' },
              { label: 'Custom', value: 'custom' },
            ]}
            selected={[settings.inputBackground]}
            onChange={([value]) => set('inputBackground')(value)}
          />
          {settings.inputBackground === 'custom' && (
            <ColorField
              label="Custom background color"
              value={settings.inputBackgroundColor}
              onChange={set('inputBackgroundColor')}
            />
          )}
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          {/* Checked checkboxes (e.g. Terms and conditions) and radio buttons (Delivery step). */}
          <Text as="h3" variant="bodyMd" fontWeight="medium">
            Checkbox and radio button
          </Text>
          <ColorField label="Background color" value={settings.radioColor} onChange={set('radioColor')} />
          <ColorField label="Checkmark color" value={settings.radioIconColor} onChange={set('radioIconColor')} />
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
