import { Fragment, forwardRef, useLayoutEffect, useRef } from 'react';
import { BlockStack, Box, Button, InlineStack, Text } from '@shopify/polaris';
import { LinkIcon, TextBoldIcon, TextItalicIcon, TextUnderlineIcon } from '@shopify/polaris-icons';
import { StrikethroughIcon, VariableIcon } from './icons.jsx';
import './RichTextField.css';

// CUSTOM: Polaris has no rich text editor – Candy Rack uses an external library for it in production.
// This is a look-alike: `value` marks bold parts with **…**, e.g. "You're **{{amount}}** away from **free shipping**".
// `variables` shows the insert-variable button on the right of the toolbar.
// Without `onChange` it's read-only. With `onChange` the text can be edited, up to maxLength characters (the **
// marks don't count):
//   - as rich text: bold shows bold, Bold in the toolbar (or ⌘B) makes the selection bold or not, Insert variable
//     adds {{amount}} at the cursor; the other toolbar buttons do nothing (the prototype keeps only bold)
//   - `bold`: plain text, all of it bold (a reward title)
// `onFocus` / `onBlur` are called when the field is entered / left; `placeholder` shows while it's empty (as
// production: the default text).
export function RichTextField({
  label,
  value,
  maxLength = 70,
  variables = false,
  bold = false,
  placeholder,
  onChange,
  onFocus,
  onBlur,
}) {
  const editable = Boolean(onChange);
  const rich = editable && !bold;
  const editor = useRef(null);
  const length = (bold ? value : value.replaceAll('**', '')).length;
  // Toolbar commands act on the text being edited, so the toolbar doesn't take the focus from it.
  const command = (name, argument) => {
    if (!rich || document.activeElement !== editor.current) return;
    document.execCommand(name, false, argument);
  };

  return (
    <BlockStack gap="100">
      <Text as="span" variant="bodyMd">
        {label}
      </Text>

      {/* The wrapper shows the focus ring while the text is being edited (RichTextField.css). */}
      <div className="cr-RichTextField">
        <Box
          background="input-bg-surface"
          borderWidth="0165"
          borderColor="input-border"
          borderRadius="200"
          overflowX="hidden"
          overflowY="hidden"
        >
          {/* Pressing a toolbar button keeps the focus (and the selection) in the text. */}
          <div onMouseDown={(event) => event.preventDefault()}>
            <Box background="bg-surface-secondary-hover" paddingInline="300" paddingBlock="150">
              <InlineStack align="space-between" blockAlign="center">
                <InlineStack gap="200" blockAlign="center">
                  <InlineStack gap="100">
                    <Button
                      variant="tertiary"
                      size="micro"
                      icon={TextBoldIcon}
                      accessibilityLabel="Bold"
                      onClick={() => command('bold')}
                    />
                    <Button variant="tertiary" size="micro" icon={TextItalicIcon} accessibilityLabel="Italic" />
                    <Button variant="tertiary" size="micro" icon={TextUnderlineIcon} accessibilityLabel="Underline" />
                    <Button variant="tertiary" size="micro" icon={StrikethroughIcon} accessibilityLabel="Strikethrough" />
                  </InlineStack>
                  <Box borderInlineStartWidth="025" borderColor="border" minHeight="20px" />
                  <Button variant="tertiary" size="micro" icon={LinkIcon} accessibilityLabel="Link" disabled />
                </InlineStack>
                {variables && (
                  <Button
                    variant="tertiary"
                    size="micro"
                    icon={VariableIcon}
                    accessibilityLabel="Insert variable"
                    onClick={() => command('insertText', '{{amount}}')}
                  />
                )}
              </InlineStack>
            </Box>
          </div>

          <Box paddingInline="300" paddingBlock="150">
            <BlockStack gap="100">
              {rich ? (
                <RichEditor
                  ref={editor}
                  label={label}
                  value={value}
                  maxLength={maxLength}
                  placeholder={placeholder}
                  onChange={onChange}
                  onFocus={onFocus}
                  onBlur={onBlur}
                />
              ) : editable ? (
                <input
                  className="cr-RichTextField__input cr-RichTextField__input--bold"
                  aria-label={label}
                  autoComplete="off"
                  maxLength={maxLength}
                  value={value}
                  placeholder={placeholder}
                  onChange={(event) => onChange(event.target.value)}
                  onFocus={onFocus}
                  onBlur={onBlur}
                />
              ) : (
                <Text as="p" variant="bodyMd">
                  {value.split('**').map((part, index) =>
                    index % 2 === 1 ? (
                      <Text key={index} as="span" fontWeight="semibold">
                        {part}
                      </Text>
                    ) : (
                      <Fragment key={index}>{part}</Fragment>
                    ),
                  )}
                </Text>
              )}
              <Text as="p" variant="bodyMd" tone="subdued" alignment="end">
                {length}/{maxLength}
              </Text>
            </BlockStack>
          </Box>
        </Box>
      </div>
    </BlockStack>
  );
}

// "**a** b" → "<strong>a</strong> b" (the text escaped).
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const toHtml = (value) =>
  value
    .split('**')
    .map((part, index) => (index % 2 === 1 ? `<strong>${escape(part)}</strong>` : escape(part)))
    .join('');

// The edited text back to **…** marks: bold elements (<strong>, <b>, a bold style) mark their text, anything else
// (italic, underline, line breaks) keeps only its text.
function toValue(root) {
  const walk = (node, inBold) =>
    [...node.childNodes]
      .map((child) => {
        if (child.nodeType === Node.TEXT_NODE) return child.data;
        if (child.nodeType !== Node.ELEMENT_NODE) return '';
        const weight = child.style?.fontWeight;
        const isBold = ['STRONG', 'B'].includes(child.tagName) || weight === 'bold' || Number(weight) >= 600;
        if (isBold && !inBold) return `**${walk(child, true)}**`;
        return walk(child, inBold);
      })
      .join('');
  // Bold next to bold is one bold part; an empty bold part is nothing.
  return walk(root, false).replaceAll('****', '').replaceAll('\u00a0', ' ');
}

// The editable rich text: a contenteditable element whose content is set from `value` only when it changes from
// outside (not while typing, which would move the cursor).
const RichEditor = forwardRef(function RichEditor(
  { label, value, maxLength, placeholder, onChange, onFocus, onBlur },
  ref,
) {
  const element = useRef(null);
  const shown = useRef(null); // the value the element shows
  const setRef = (node) => {
    element.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  useLayoutEffect(() => {
    if (value === shown.current) return;
    element.current.innerHTML = toHtml(value);
    shown.current = value;
  }, [value]);

  const moveCaretToEnd = () => {
    const range = document.createRange();
    range.selectNodeContents(element.current);
    range.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  };

  return (
    <div
      ref={setRef}
      className="cr-RichTextField__input"
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-label={label}
      aria-multiline="false"
      data-placeholder={placeholder}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={(event) => {
        // One line; only bold of the formatting shortcuts.
        if (event.key === 'Enter') event.preventDefault();
        if ((event.metaKey || event.ctrlKey) && ['i', 'u'].includes(event.key.toLowerCase())) event.preventDefault();
      }}
      onPaste={(event) => {
        event.preventDefault();
        document.execCommand('insertText', false, event.clipboardData.getData('text/plain').replace(/\s+/g, ' '));
      }}
      onInput={() => {
        const next = toValue(element.current);
        if (next.replaceAll('**', '').length > maxLength) {
          // Over the limit: back to the last text.
          element.current.innerHTML = toHtml(shown.current);
          moveCaretToEnd();
          return;
        }
        // Emptied: no leftover <br>, so the placeholder shows.
        if (next === '') element.current.innerHTML = '';
        shown.current = next;
        onChange(next);
      }}
    />
  );
});
