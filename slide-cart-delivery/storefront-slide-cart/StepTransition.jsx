import { useEffect, useRef, useState } from 'react';

// TEMPORARY: the ways the slide cart can go from one step to the next, until the team picks one.
export const TRANSITIONS = [
  { value: 'parallax', label: 'Parallax' }, // the new step slides in over the old one, which shifts a bit
  { value: 'slide', label: 'Slide' }, // the new step pushes the old one out (back: the other way)
  { value: 'slide-over', label: 'Slide over' }, // the new step slides in over the old one, which stays put
  { value: 'instant', label: 'Instant' }, // the step swaps at once (no animation)
];

const ORDER = ['cart', 'delivery'];

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Shows the slide cart's current step (render(step) draws it). On a step change, the step left stays
// on screen until the new one has come in, the direction (forward = to a later step) picks the side.
// open: whether the slide cart is open. A step that changes as it opens (it was closed) swaps at once –
// the cart slides in already on the new step.
export function StepTransition({ step, transition: chosen, open = true, render }) {
  const transition = TRANSITIONS.some(({ value }) => value === chosen) ? chosen : 'parallax';
  const [shown, setShown] = useState(step);
  const [leaving, setLeaving] = useState(null);
  const [direction, setDirection] = useState('forward');
  const wasOpen = useRef(open);
  useEffect(() => {
    wasOpen.current = open;
  }, [open]);

  if (step !== shown) {
    const animate = wasOpen.current && transition !== 'instant' && !reducedMotion();
    setLeaving(animate ? shown : null);
    setDirection(ORDER.indexOf(step) > ORDER.indexOf(shown) ? 'forward' : 'back');
    setShown(step);
  }

  // Both panels keep their step as the key, so the step left is the same instance (its scroll stays).
  // The change ends with the first panel animation that ends (in "Slide over" only one panel moves).
  return (
    <div
      className={`step-stage step-stage--${transition} step-stage--${direction}`}
      onAnimationEnd={(event) => {
        if (event.target.parentElement === event.currentTarget) setLeaving(null);
      }}
    >
      {leaving && (
        <div key={leaving} className="step-panel step-panel--leaving" aria-hidden="true" inert="">
          {render(leaving)}
        </div>
      )}
      <div key={shown} className={`step-panel${leaving ? ' step-panel--entering' : ''}`}>
        {render(shown)}
      </div>
    </div>
  );
}
