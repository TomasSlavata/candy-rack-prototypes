// Postal code format per country (the country names the Delivery step offers).
// "#" is a digit, anything else is a separator the field adds as the customer types.
const FORMATS = {
  Czechia: '### ##',
  Slovakia: '### ##',
  Poland: '##-###',
  Hungary: '####',
  Romania: '######',
  'United States': '#####',
};

// Keeps only the digits the country's format has room for and adds its separators,
// e.g. Czechia "12345" → "123 45", Poland "12345" → "12-345".
// A separator is only added once a digit follows it, so deleting works naturally.
// A country without a format keeps the value as typed.
export function formatPostalCode(country, value) {
  const format = FORMATS[country];
  if (!format) return value;

  const digits = value.replace(/\D/g, '').split('');
  let result = '';
  for (const char of format) {
    if (digits.length === 0) break;
    result += char === '#' ? digits.shift() : char;
  }
  return result;
}

// Whether the postal code has all the digits of the country's format – only then can Shopify return
// the shipping methods for it. A country without a format: anything entered.
export function isCompletePostalCode(country, value) {
  const format = FORMATS[country];
  if (!format) return value.trim() !== '';
  return formatPostalCode(country, value).length === format.length;
}

// How long the shipping methods take to load for a complete postal code, in ms (SAMPLE: a real
// answer from Shopify varies, around 800 ms).
// TEMPORARY: 6 s, to try "Continue to checkout" while the methods load.
export const METHODS_WAIT = 6000;

// Postal codes the field suggests – SAMPLE DATA for the prototype, a few cities per country.
// In production they come from a postal code service (Shopify doesn't offer a lookup).
// SAMPLE_PREFIXES lists what to type to see them (the storefront's prototype settings show it).
// Storefront only – the admin preview has no suggestions.
const SAMPLE_CODES = {
  Czechia: [
    ['100 00', 'Praha 10'],
    ['110 00', 'Praha 1'],
    ['120 00', 'Praha 2'],
    ['130 00', 'Praha 3'],
    ['140 00', 'Praha 4'],
    ['150 00', 'Praha 5'],
    ['160 00', 'Praha 6'],
    ['170 00', 'Praha 7'],
    ['180 00', 'Praha 8'],
    ['186 00', 'Praha 8'],
    ['190 00', 'Praha 9'],
    ['252 10', 'Mníšek pod Brdy'],
    ['252 41', 'Dolní Břežany'],
    ['252 42', 'Jesenice'],
    ['252 43', 'Průhonice'],
    ['252 50', 'Vestec'],
    ['252 62', 'Horoměřice'],
    ['252 63', 'Roztoky'],
    ['301 00', 'Plzeň'],
    ['602 00', 'Brno'],
    ['603 00', 'Brno'],
    ['612 00', 'Brno'],
    ['615 00', 'Brno'],
    ['702 00', 'Ostrava'],
  ],
  Slovakia: [
    ['040 01', 'Košice'],
    ['811 01', 'Bratislava'],
    ['811 02', 'Bratislava'],
    ['811 03', 'Bratislava'],
    ['811 04', 'Bratislava'],
    ['811 05', 'Bratislava'],
    ['821 01', 'Bratislava'],
    ['821 04', 'Bratislava'],
    ['821 05', 'Bratislava'],
  ],
  Poland: [
    ['00-001', 'Warszawa'],
    ['00-019', 'Warszawa'],
    ['00-024', 'Warszawa'],
    ['00-042', 'Warszawa'],
    ['00-050', 'Warszawa'],
    ['30-001', 'Kraków'],
    ['30-002', 'Kraków'],
    ['30-010', 'Kraków'],
    ['50-001', 'Wrocław'],
    ['80-001', 'Gdańsk'],
  ],
  Hungary: [
    ['1011', 'Budapest'],
    ['1012', 'Budapest'],
    ['1013', 'Budapest'],
    ['1014', 'Budapest'],
    ['1051', 'Budapest'],
    ['1052', 'Budapest'],
    ['1053', 'Budapest'],
    ['4024', 'Debrecen'],
    ['6720', 'Szeged'],
  ],
  Romania: [
    ['010011', 'București'],
    ['010012', 'București'],
    ['010013', 'București'],
    ['010014', 'București'],
    ['010015', 'București'],
    ['400001', 'Cluj-Napoca'],
    ['400002', 'Cluj-Napoca'],
    ['700001', 'Iași'],
  ],
};

// Suggestions start after this many digits.
export const SUGGEST_FROM_DIGITS = 3;

// How long the suggestions take after the last digit, in ms: the field waits for a pause in typing
// (300 ms) and then for the service's answer (SAMPLE: 600 ms, a real one varies).
export const SUGGEST_WAIT = 300 + 600;

const digitsOf = (value) => value.replace(/\D/g, '');

// The country's postal codes that start with the entered digits – [{ code, city }],
// empty below SUGGEST_FROM_DIGITS digits.
export function suggestPostalCodes(country, value) {
  const digits = digitsOf(value);
  if (digits.length < SUGGEST_FROM_DIGITS) return [];
  return (SAMPLE_CODES[country] ?? [])
    .filter(([code]) => digitsOf(code).startsWith(digits))
    .map(([code, city]) => ({ code, city }));
}

// Whether a complete postal code exists: the postal code service knows it – the same data as the suggestions,
// so they never disagree (SAMPLE: only the codes in SAMPLE_CODES exist). In production the check comes back
// with the methods. A country the service has no data for (here the United States) accepts any code.
export function isExistingPostalCode(country, value) {
  const codes = SAMPLE_CODES[country];
  if (!codes) return true;
  const digits = digitsOf(value);
  return codes.some(([code]) => digitsOf(code) === digits);
}

// First digits of valid postal codes (they show suggestions), per country – a hint for whoever tries
// the prototype. Just the digits to type, the field adds the separators itself.
export const SAMPLE_PREFIXES = Object.entries({
  Czechia: ['252', '186', '602'],
  Slovakia: ['811', '821', '040'],
  Poland: ['000', '300', '500'],
  Hungary: ['101', '105', '402'],
  Romania: ['010', '400', '700'],
}).map(([country, prefixes]) => ({ country, prefixes }));
