import { useEffect, useRef, useState } from 'react';
import closeIcon from '../../shared/storefront/images/close.svg';
import { PickupPin } from '../PickupPin.jsx';

// MOCK of the pickup point app – roughly how Globe Pickup Points & Shipping looks. In production the app opens
// its own window with a real map; Candy Rack only gets the chosen point back. Not designed by us: just enough
// to show the flow. The map is a grey area with the points' pins.
// A point (in the list or on the map) opens its detail; "Select this point" picks it and closes the window.
// Closing it without a point (X, overlay, Esc) leaves the choice to the cart (see main.jsx).

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// SAMPLE opening hours: a box is open nonstop, a shop on weekdays and Saturday.
const hoursOf = (point) =>
  DAYS.map((day, index) => [
    day,
    point.allDay ? '00:00–23:59' : index < 5 ? '08:00–20:00' : index === 5 ? '09:00–18:00' : 'Closed',
  ]);

const icon = (source) => ({ '--icon': `url("${source}")` });

export function PickupPointModal({ method, selectedPointId, onChoose, onClose }) {
  const [activeId, setActiveId] = useState(selectedPointId ?? null);
  const active = method.pickupPoints.find((point) => point.id === activeId);
  const listRef = useRef(null);

  // A point picked on the map: its row scrolls into view in the list.
  useEffect(() => {
    listRef.current?.querySelector('.is-selected')?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const selectButton = (point) => (
    <button type="button" className="globe-mock__select" onClick={() => onChoose(point)}>
      Select this point
    </button>
  );

  return (
    <div className="globe-mock" role="dialog" aria-modal="true" aria-label={`${method.title} – choose a pickup point`}>
      <div className="globe-mock__overlay" onClick={onClose} />
      <div className="globe-mock__window">
        <aside className="globe-mock__sidebar">
          <div className="globe-mock__search">
            <input type="search" className="globe-mock__input" placeholder="City or postal code" aria-label="City or postal code" />
          </div>
          <ul className="globe-mock__list" ref={listRef}>
            {method.pickupPoints.map((point) => {
              const isActive = point.id === activeId;
              return (
                <li key={point.id}>
                  <div
                    className={`globe-mock__row${isActive ? ' is-selected' : ''}`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isActive}
                    onClick={() => setActiveId(point.id)}
                    onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && setActiveId(point.id)}
                  >
                    <span className="globe-mock__row-pin">
                      <PickupPin carrier={method.carrier} />
                    </span>
                    <div className="globe-mock__row-text">
                      <div className="globe-mock__name">{point.name}</div>
                      <div className="globe-mock__address">{point.address}</div>
                      {point.allDay && <span className="globe-mock__badge">24/7</span>}
                      {isActive && selectButton(point)}
                    </div>
                    {!isActive && <span className="globe-mock__distance">{point.distance}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="globe-mock__map">
          {method.pickupPoints.map((point) => (
            <button
              key={point.id}
              type="button"
              className={`globe-mock__pin${point.id === activeId ? ' is-selected' : ''}`}
              style={{ left: `${point.map.x}%`, top: `${point.map.y}%` }}
              aria-label={point.name}
              onClick={() => setActiveId(point.id)}
            >
              <PickupPin carrier={method.carrier} />
            </button>
          ))}

          {active && (
            <div className="globe-mock__detail">
              <div className="globe-mock__detail-header">
                <div className="globe-mock__detail-name">{active.name}</div>
                <button
                  type="button"
                  className="globe-mock__icon-button globe-mock__icon-button--small"
                  aria-label="Close detail"
                  onClick={() => setActiveId(null)}
                >
                  <span className="globe-mock__icon" style={icon(closeIcon)} aria-hidden="true" />
                </button>
              </div>
              <div className="globe-mock__address">{active.address}</div>
              {active.allDay && <span className="globe-mock__badge">24/7</span>}
              <div className="globe-mock__hours">
                <div className="globe-mock__hours-title">Opening hours</div>
                {hoursOf(active).map(([day, time]) => (
                  <div key={day} className="globe-mock__hours-row">
                    <span>{day}</span>
                    <span>{time}</span>
                  </div>
                ))}
              </div>
              {selectButton(active)}
            </div>
          )}

          <button type="button" className="globe-mock__icon-button globe-mock__close" aria-label="Close" onClick={onClose}>
            <span className="globe-mock__icon" style={icon(closeIcon)} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
