import { Fragment, useState } from 'react';
import { Badge, Banner, BlockStack, Box, Button, Card, Divider, InlineStack, Link, Modal, Text, TextField } from '@shopify/polaris';
import { ColorField } from '../../shared/custom/ColorField.jsx';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { usePersistentState } from '../../shared/usePersistentState.js';
import {
  ACTIONS_VARIANT_DEFAULT,
  ACTIONS_VARIANT_KEY,
  DEFAULT_SETTINGS,
  FONT_SIZE,
  MAX_LENGTH,
  SHIPPING_SETTINGS_DEFAULT,
  SHIPPING_SETTINGS_KEY,
} from '../settings.js';

// The Shipping row of the Delivery step's summary – in Delivery › Total or on the Totals page (TEMPORARY variant).
export const SHIPPING_FIELDS = [
  { key: 'shippingTitle', label: 'Shipping title' },
  { key: 'shippingValue', label: 'Shipping value', helpText: 'Shown until customers select a shipping method.' },
  { key: 'freeShippingValue', label: 'Free shipping value', helpText: 'Shown when a discount code makes shipping free.' },
];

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
        helpText: 'Appears after pressing the checkout button if the postal code is empty.',
      },
    ],
  },
  {
    title: 'Shipping method',
    fields: [
      { key: 'shippingMethodTitle', label: 'Title' },
      { key: 'shippingMethodTitleSize', label: 'Font size', type: 'fontSize' },
    ],
  },
  // Changed from Figma "Banner": both boxes above the methods – the info box and the error box (no method
  // selected) – with one font size. A field's own error (Postal code) stays with the field.
  {
    title: 'Banners',
    fields: [
      { key: 'bannerText', label: 'Info text', multiline: true, helpText: 'Shown until customers enter a postal code.' },
      {
        key: 'shippingMethodError',
        label: 'Error text',
        multiline: true,
        helpText: 'Appears after pressing the checkout button if no shipping method is selected.',
      },
      { key: 'bannerFontSize', label: 'Font size', type: 'fontSize' },
    ],
  },
  {
    title: 'Shipping option',
    fields: [
      { key: 'optionBackground', label: 'Background color', type: 'color' },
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
  // TEMPORARY: only with the Totals variant "In Delivery" (settings.js) – otherwise on the Totals page.
  { title: 'Total', fields: SHIPPING_FIELDS },
  {
    title: 'Primary button',
    fields: [
      // The {{total}} variable is an open question for the dev team – the preview already fills it in.
      {
        key: 'buttonLabel',
        label: 'Button label',
        helpText: 'Use the {{total}} variable to display the estimated total.',
      },
    ],
  },
];

export function Field({ field, value, onChange, onFocus }) {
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
      onFocus={onFocus}
    />
  );
}

// Delivery section of the slide cart settings: on/off and the texts and look of the Delivery step.
export function DeliveryCard({ settings, onChange }) {
  // A dismissed banner stays dismissed for this viewer (not a setting – it isn't saved with the page).
  const [bannerDismissed, setBannerDismissed] = usePersistentState('slide-cart-delivery:banner-dismissed', false);
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  // TEMPORARY: Checkout buttons variant (settings.js). "Separate buttons": the Delivery step's button is the
  // checkout button, its label is in Checkout buttons – so no Primary button section here.
  const [actionsVariant] = usePersistentState(ACTIONS_VARIANT_KEY, ACTIONS_VARIANT_DEFAULT);
  const separate = actionsVariant === 'separate';
  // TEMPORARY: Totals variant (settings.js) – "In Totals" moves the Total section to the Totals page.
  const [shippingSettings] = usePersistentState(SHIPPING_SETTINGS_KEY, SHIPPING_SETTINGS_DEFAULT);
  const sections = SECTIONS.filter(
    (section) =>
      !(separate && section.title === 'Primary button') && !(shippingSettings === 'total' && section.title === 'Total'),
  );
  // "Separate buttons": a button going to the cart page gets a warning before Delivery turns on.
  const [confirmOpen, setConfirmOpen] = useState(false);
  // A shown secondary button going to the cart page counts too: with Delivery on it acts as "Stay on page".
  const primaryToCartPage = settings.primaryAction === 'cartPage';
  const secondaryToCartPage = settings.secondaryShow && settings.secondaryAction === 'cartPage';
  const turnOn = () => onChange({ ...settings, enabled: true });
  const toggle = () => {
    if (settings.enabled) onChange({ ...settings, enabled: false });
    else if (separate && (primaryToCartPage || secondaryToCartPage)) setConfirmOpen(true);
    else turnOn();
  };

  return (
    // Sections split by full-width dividers, so the card has no padding of its own.
    <Card padding="0">
      {/* APP BRIDGE: modal (ui-modal) */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Turn on Delivery?"
        primaryAction={{
          content: 'Turn on',
          onAction: () => {
            turnOn();
            setConfirmOpen(false);
          },
        }}
        secondaryActions={[{ content: 'Cancel', onAction: () => setConfirmOpen(false) }]}
      >
        <Modal.Section>
          <BlockStack gap="200">
            {primaryToCartPage && (
              <Text as="p">
                Your primary button goes to the cart page. With Delivery on, customers go from the cart to the Delivery
                step and from there to checkout.
              </Text>
            )}
            {secondaryToCartPage && (
              <Text as="p">
                Your secondary button goes to the cart page. With Delivery on, it closes the cart instead.
              </Text>
            )}
            <Text as="p">Check the buttons in Checkout buttons.</Text>
          </BlockStack>
        </Modal.Section>
      </Modal>
      {sections.map((section, index) => (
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
                    <Button onClick={toggle}>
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
