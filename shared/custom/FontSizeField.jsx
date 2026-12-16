import { useState } from 'react';
import { Box, RangeSlider, TextField } from '@shopify/polaris';

// A font size setting: Polaris RangeSlider with the px field as its suffix (Figma "Range slider + Text field").
// Polaris draws the rest of the track solid, the design has it dashed.
// The field takes whole numbers; on blur it goes to the nearest allowed size (or back, if it's empty).
// Same as the one in reward-bar-tiers/admin-slide-cart/AppearanceSection.jsx, with the range as props.
// Also for other sliders with a number field: `unit` ("px" by default, e.g. "%"), and a `step` the typed
// value snaps to (e.g. 20 for 0–100% in steps of 20).
// onFocus / onBlur – the slider or the field gets / loses focus.
export function FontSizeField({ label, value, min, max, step = 1, unit = 'px', onChange, onFocus, onBlur }) {
  const [draft, setDraft] = useState(null); // what's typed, while the field is focused
  const snap = (size) => Math.min(max, Math.max(min, min + Math.round((size - min) / step) * step));
  const maxDigits = String(max).length;

  const type = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, maxDigits);
    setDraft(digits);
    const size = Number.parseInt(digits, 10);
    if (size >= min && size <= max && (size - min) % step === 0) onChange(size);
  };
  const finish = () => {
    const size = Number.parseInt(draft, 10);
    if (!Number.isNaN(size)) onChange(snap(size));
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
      onFocus={onFocus}
      onBlur={onBlur}
      suffix={
        <Box width="76px">
          <TextField
            label={label}
            labelHidden
            suffix={unit}
            inputMode="numeric"
            autoComplete="off"
            value={draft ?? String(value)}
            onChange={type}
            onFocus={onFocus}
            onBlur={() => {
              finish();
              onBlur?.();
            }}
          />
        </Box>
      }
    />
  );
}
