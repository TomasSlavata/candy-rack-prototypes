import { useCallback, useEffect, useState } from 'react';

const PREFIX = 'candy-rack-prototypes:';
// Same-tab change: the browser's storage event only reaches other tabs.
const SAME_TAB_EVENT = 'candy-rack-prototypes:change';

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function read(storageKey, initialValue) {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === null) return initialValue;
    const parsed = JSON.parse(stored);
    // Fill in settings added to the defaults after the value was saved.
    return isPlainObject(initialValue) && isPlainObject(parsed) ? { ...initialValue, ...parsed } : parsed;
  } catch {
    return initialValue;
  }
}

// Like useState, but the value survives page reloads (stored in the browser's localStorage).
// Each viewer has their own copy – nothing is shared between people.
// Other open tabs of the same browser update live, so an admin part and a storefront part stay in sync –
// and so do other components of the same page using the same key.
export function usePersistentState(key, initialValue) {
  const storageKey = PREFIX + key;
  const [value, setValue] = useState(() => read(storageKey, initialValue));

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === storageKey) setValue(read(storageKey, initialValue));
    };
    const onSameTab = (event) => {
      if (event.detail === storageKey) setValue(read(storageKey, initialValue));
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(SAME_TAB_EVENT, onSameTab);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SAME_TAB_EVENT, onSameTab);
    };
  }, [storageKey, initialValue]);

  const save = useCallback(
    (next) => {
      setValue(next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent(SAME_TAB_EVENT, { detail: storageKey }));
      } catch {
        // Storage can be unavailable (private window) – keep the in-memory value.
      }
    },
    [storageKey],
  );

  const reset = useCallback(() => {
    setValue(initialValue);
    try {
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new CustomEvent(SAME_TAB_EVENT, { detail: storageKey }));
    } catch {}
  }, [storageKey, initialValue]);

  return [value, save, reset];
}

// The feature folder this page belongs to, read from the URL: /reward-bar/admin-slide-cart/ → "reward-bar".
function currentFeature() {
  const segments = window.location.pathname.split('/').filter((s) => s && s !== 'index.html');
  return segments.at(-2) ?? 'unknown';
}

// Settings shared by all parts of one feature (admin saves them, storefront reads them).
// Keep `defaults` in the feature's settings.js and import it from every part.
export function useFeatureSettings(defaults) {
  return usePersistentState(`${currentFeature()}:settings`, defaults);
}
