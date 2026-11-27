import { useState } from 'react';
import { Box, RangeSlider, TextField } from '@shopify/polaris';

// A font size setting: Polaris RangeSlider with the px field as its suffix (Figma "Range slider + Text field").
// Polaris draws the rest of the track solid, the design has it dashed.
// The field takes whole numbers; on blur it goes to the nearest allowed size (or back, if it's empty).
// Same as the one in reward-bar-tiers/admin-slide-cart/AppearanceSection.jsx, with the range as props.
export function FontSizeField({ label, value, min, max, step = 1, onChange }) {
  const [draft, setDraft] = useState(null); // what's typed, while the field is focused
  const clamp = (size) => Math.min(max, Math.max(min, size));

  const type = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, 2);
    setDraft(digits);
    const size = Number.parseInt(digits, 10);
    if (size >= min && size <= max) onChange(size);
  };
  const finish = () => {
    const size = Number.parseInt(draft, 10);
    if (!Number.isNaN(size)) onChange(clamp(size));
    setDraft(null);
  };

  return (
    <RangeSlider
      label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      suffix={
        <Box width="76px">
          <TextField
            label={label}
            labelHidden
            suffix="px"
            inputMode="numeric"
            autoComplete="off"
            value={draft ?? String(value)}
            onChange={type}
            onBlur={finish}
          />
        </Box>
      }
    />
  );
}
