import { Badge, BlockStack, Box, Button, Card, Checkbox, Divider, InlineStack, Text } from '@shopify/polaris';
import { DISCOUNT_BUTTON_FONT_SIZE } from '../settings.js';
import { BorderFields, ColorPair } from './CheckoutButtonsCard.jsx';
import { heading, useFields } from './SectionSettings.jsx';

// Discounts section of the slide cart settings, as in production (slide-cart-settings?tab=discountCodes): on/off,
// Collapsible discount field (with its title), Text input, Button and Tag. Production's grey Preview band ("Show
// order discount in preview") isn't here – the tag shows while its font size is edited.
//   enabled, onToggle – on/off (kept with the other sections, SECTIONS_KEY in the admin)
//   settings, onChange – the feature settings (settings.js, discount… keys) and their change
//   onFieldEditing(key, editing) – editing a field starts (true) / ends (false): the preview shows the state the
//   field is seen in (the section open, with the error, Apply as while hovered, a tag)
export function DiscountsCard({ enabled, onToggle, settings, onChange, onFieldEditing = () => {} }) {
  const { set, editing, text, fontSize } = useFields(settings, onChange, onFieldEditing);

  return (
    // Sections split by full-width dividers, as in production.
    <Card padding="0">
      <Box padding="400">
        <BlockStack gap="400">
          <InlineStack align="space-between" blockAlign="center">
            <InlineStack gap="200" blockAlign="center">
              <Text as="h2" variant="headingSm">
                Discounts
              </Text>
              {enabled ? <Badge tone="success">On</Badge> : <Badge>Off</Badge>}
            </InlineStack>
            <Button onClick={onToggle}>{enabled ? 'Turn off' : 'Turn on'}</Button>
          </InlineStack>
          <Checkbox
            label="Collapsible discount field"
            checked={settings.discountCollapsible}
            onChange={set('discountCollapsible')}
          />
          {settings.discountCollapsible && (
            <>
              {text('discountTitle', 'Title')}
              {fontSize('discountTitleFontSize')}
            </>
          )}
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          {heading('Text input')}
          {text('discountPlaceholder', 'Input placeholder')}
          {text('discountErrorMessage', 'Error message', "Appears after pressing Apply if the code can't be used.")}
          {fontSize('discountErrorFontSize', 'Error message font size')}
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          {heading('Button')}
          {text('discountButtonLabel', 'Button label')}
          {fontSize('discountButtonFontSize', 'Font size', DISCOUNT_BUTTON_FONT_SIZE)}
          <ColorPair settings={settings} set={set} editing={editing} prefix="discountButtonBg" label="Background" />
          <ColorPair settings={settings} set={set} editing={editing} prefix="discountButtonText" label="Text" />
          <BorderFields settings={settings} set={set} editing={editing} prefix="discountButton" />
        </BlockStack>
      </Box>
      <Divider />
      <Box padding="400">
        <BlockStack gap="400">
          {heading('Tag')}
          {fontSize('discountTagFontSize')}
        </BlockStack>
      </Box>
    </Card>
  );
}
