import { useEffect } from 'react';
import closeIcon from '../../shared/storefront/images/close.svg';
import packetaPin from '../images/packeta-pin.svg';

// MOCK of the pickup point app (e.g. Globe Pickup Points & Shipping). In production the app opens its own
// window with a map – Candy Rack only gets the chosen point back. Not designed by us, so it's kept plain.
// Closing it without a point (X, overlay, Esc) leaves the choice to the cart (see main.jsx).
export function PickupPointModal({ method, selectedPointId, onChoose, onClose }) {
  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="pickup-modal" role="dialog" aria-modal="true" aria-labelledby="pickup-modal-title">
      <div className="pickup-modal__overlay" onClick={onClose} />
      <div className="pickup-modal__window">
        <header className="pickup-modal__header">
          <div>
            <h2 id="pickup-modal-title" className="pickup-modal__title">
              Choose a pickup point
            </h2>
            <p className="muted">{method.title}</p>
          </div>
          <button type="button" className="pickup-modal__close" aria-label="Close" onClick={onClose}>
            <span className="pickup-modal__icon" style={{ '--icon': `url("${closeIcon}")` }} aria-hidden="true" />
          </button>
        </header>

        <p className="pickup-modal__mock">Mock – the pickup point app shows its own map here.</p>

        <ul className="pickup-modal__points">
          {method.pickupPoints.map((point) => (
            <li key={point.id}>
              <button
                type="button"
                className={`pickup-modal__point${point.id === selectedPointId ? ' is-selected' : ''}`}
                onClick={() => onChoose(point)}
              >
                <img className="pickup-modal__pin" src={packetaPin} alt="" />
                <span>
                  <strong>{point.name}</strong>
                  <span className="muted">{point.address}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
