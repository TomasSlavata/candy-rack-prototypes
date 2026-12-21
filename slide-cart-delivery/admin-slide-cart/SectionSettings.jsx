import { BlockStack, Checkbox, Text, TextField } from '@shopify/polaris';
import { FontSizeField } from '../../shared/custom/FontSizeField.jsx';
import { DEFAULT_SETTINGS, MAX_LENGTH, SMALL_FONT_SIZE } from '../settings.js';

// The few settings of Terms and conditions that the prototype has: the ones whose state the preview shows only while
// they're edited (the rest of the section stands in as a skeleton, SectionCard) – and the fields' helpers, also for
// DiscountsCard. Labels, help texts and limits as in production (slide-cart-settings).
//   settings, onChange – the feature settings (settings.js) and their change
//   onFieldEditing(key, editing) – editing a field starts (true) / ends (false): the preview shows the state the
//   field is seen in (SlideCartSettings › EDIT_PREVIEW_GROUPS)

export function useFields(settings, onChange, onFieldEditing) {
  const set = (key) => (value) => onChange({ ...settings, [key]: value });
  const editing = (key) => ({ onFocus: () => onFieldEditing(key, true), onBlur: () => onFieldEditing(key, false) });
  const text = (key, label, helpText) => (
    <TextField
      label={label}
      value={settings[key]}
      maxLength={MAX_LENGTH[key]}
      showCharacterCount
      placeholder={DEFAULT_SETTINGS[key]}
      helpText={helpText}
      autoComplete="off"
      onChange={set(key)}
      {...editing(key)}
    />
  );
  const fontSize = (key, label = 'Font size', range = SMALL_FONT_SIZE) => (
    <FontSizeField label={label} value={settings[key]} {...range} onChange={set(key)} {...editing(key)} />
  );
  return { set, editing, text, fontSize };
}

export const heading = (title) => (
  <Text as="h3" variant="bodyMd" fontWeight="medium">
    {title}
  </Text>
);

// Terms and conditions › Required consent and its Error message (production shows the field only with the consent
// required).
export function TermsSettings({ settings, onChange, onFieldEditing = () => {} }) {
  const { set, text } = useFields(settings, onChange, onFieldEditing);
  return (
    <BlockStack gap="400">
      <Checkbox label="Required consent" checked={settings.termsRequiredConsent} onChange={set('termsRequiredConsent')} />
      {settings.termsRequiredConsent &&
        text('termsErrorMessage', 'Error message', 'Appears after pressing Checkout if the checkbox is unchecked.')}
    </BlockStack>
  );
}
