import { Fragment } from 'react';
import { Badge, Banner, BlockStack, Box, Button, Card, Divider, InlineStack, Link, Text, TextField } from '@shopify/polaris';
import { ColorField } from '../../shared/custom/ColorField.jsx';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { usePersistentState } from '../../shared/usePersistentState.js';
import { DEFAULT_SETTINGS, FONT_SIZE, MAX_LENGTH } from '../settings.js';

// The sections of the card, top to bottom (Figma "37.1 Admin • Shipping Method", frame 1.1).
// Each field: a text (with its max length), a font size or a color; helpText where the design has one.
const SECTIONS = [
  { title: 'Top bar', fields: [{ key: 'topBarTitle', label: 'Title' }] },
  { title: 'Country', fields: [{ key: 'countryLabel', label: 'Label' }] },
  {
    title: 'Postal code',
    fields: [
      { key: 'postalCodeLabel', label: 'Label' },
      {
        key: 'postalCodeError',
        label: 'Error message',
        helpText: 'Appears after pressing Continue to checkout if the postal code is empty.',
      },
    ],
  },
  {
    title: 'Shipping method',
    fields: [
      { key: 'shippingMethodTitle', label: 'Title' },
      { key: 'shippingMethodTitleSize', label: 'Font size', type: 'fontSize' },
      {
        key: 'shippingMethodError',
        label: 'Error message',
        helpText: 'Appears after pressing Continue to checkout if no shipping method is selected.',
      },
    ],
  },
  {
    title: 'Banner',
    fields: [
      { key: 'bannerText', label: 'Text', multiline: true, helpText: 'Shown until customers enter a postal code.' },
      { key: 'bannerFontSize', label: 'Font size', type: 'fontSize' },
    ],
  },
  {
    title: 'Shipping option',
    fields: [
      { key: 'methodNameFontSize', label: 'Method name font size', type: 'fontSize' },
      { key: 'descriptionFontSize', label: 'Description and price font size', type: 'fontSize' },
    ],
  },
  {
    title: 'Change link',
    fields: [
      { key: 'changeLinkLabel', label: 'Link label' },
      { key: 'changeLinkFontSize', label: 'Font size', type: 'fontSize' },
      { key: 'changeLinkColor', label: 'Text link color', type: 'color' },
    ],
  },
  {
    title: 'Total',
    fields: [
      { key: 'shippingTitle', label: 'Shipping title' },
      { key: 'shippingValue', label: 'Shipping value', helpText: 'Shown until customers select a shipping method.' },
    ],
  },
  {
    title: 'Primary button',
    fields: [
      // The {{total}} variable is an open question for the dev team – the preview already fills it in.
      {
        key: 'buttonLabel',
        label: 'Button label',
        helpText: 'Use the {{total}} variable to display the estimated total. The button looks as set in Checkout buttons.',
      },
    ],
  },
];

function Field({ field, value, onChange }) {
  if (field.type === 'fontSize') {
    return <FontSizeField label={field.label} value={value} {...FONT_SIZE} onChange={onChange} />;
  }
  if (field.type === 'color') {
    return <ColorField label={field.label} value={value} onChange={onChange} />;
  }
  return (
    <TextField
      label={field.label}
      value={value}
      maxLength={MAX_LENGTH[field.key]}
      showCharacterCount
      placeholder={DEFAULT_SETTINGS[field.key]}
      multiline={field.multiline ? 2 : undefined}
      helpText={field.helpText}
      autoComplete="off"
      onChange={onChange}
    />
  );
}

// Delivery section of the slide cart settings: on/off and the texts and look of the Delivery step.
export function DeliveryCard({ settings, onChange }) {
  // A dismissed banner stays dismissed for this viewer (not a setting – it isn't saved with the page).
  const [bannerDismissed, setBannerDismissed] = usePersistentState('slide-cart-delivery:banner-dismissed', false);
  const set = (key) => (value) => onChange({ ...settings, [key]: value });

  return (
    // Sections split by full-width dividers, so the card has no padding of its own.
    <Card padding="0">
      {SECTIONS.map((section, index) => (
        <Fragment key={section.title}>
          {index > 0 && <Divider />}
          <Box padding="400">
            <BlockStack gap="400">
              {index === 0 && (
                <BlockStack gap="300">
                  <InlineStack align="space-between" blockAlign="start">
                    <InlineStack gap="200" blockAlign="center">
                      <Text as="h2" variant="headingSm">
                        Delivery
                      </Text>
                      {settings.enabled ? <Badge tone="success">On</Badge> : <Badge>Off</Badge>}
                    </InlineStack>
                    <Button onClick={() => onChange({ ...settings, enabled: !settings.enabled })}>
                      {settings.enabled ? 'Turn off' : 'Turn on'}
                    </Button>
                  </InlineStack>
                  {!bannerDismissed && (
                    <Banner tone="info" onDismiss={() => setBannerDismissed(true)}>
                      Customers choose a shipping method in the cart before checkout. Methods and prices come from
                      your Shopify shipping settings. {/* The help article doesn't exist yet – the link does nothing. */}
                      <Link>Learn more</Link>
                    </Banner>
                  )}
                </BlockStack>
              )}
              <Text as="h3" variant="bodyMd" fontWeight="medium">
                {section.title}
              </Text>
              {section.fields.map((field) => (
                <Field key={field.key} field={field} value={settings[field.key]} onChange={set(field.key)} />
              ))}
            </BlockStack>
          </Box>
        </Fragment>
      ))}
    </Card>
  );
}
