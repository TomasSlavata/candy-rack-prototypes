import packetaPin from './images/packeta-pin.svg';
import pplPin from './images/ppl-pin.svg';
import pplLogo from './images/ppl-logo.svg';

// Pin of a pickup point, by carrier (Figma "Pin"): Zásilkovna has its own pin, PPL is a blue pin with
// the PPL logo on it. Its size comes from the place it's in – the logo scales with the pin.
const PINS = {
  packeta: { pin: packetaPin },
  ppl: { pin: pplPin, logo: pplLogo },
};

export function PickupPin({ carrier = 'packeta' }) {
  const { pin, logo } = PINS[carrier] ?? PINS.packeta;
  return (
    <span className="sf-PickupPin">
      <img className="sf-PickupPin__pin" src={pin} alt="" />
      {logo && <img className="sf-PickupPin__logo" src={logo} alt="" />}
    </span>
  );
}
