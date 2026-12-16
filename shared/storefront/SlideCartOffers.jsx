import { useRef, useState } from 'react';
import plusIcon from './images/plus.svg';
import chevronLeftIcon from './images/chevron-left.svg';
import './SlideCartOffers.css';

// Candy Rack offers in the slide cart, as the production admin preview shows them with the default settings
// (candyrack repo, SlideCartSettings › CartPreview: LineItemOffers, EmbeddedBlockOffers). Adding does nothing.

// A 20px icon in the color of its button (CSS mask) – as Icon in SlideCart.jsx.
function Icon({ source, className = '' }) {
  return <span className={`sf-Icon ${className}`} style={{ '--sf-icon-source': `url("${source}")` }} aria-hidden="true" />;
}

// Line item offer under a cart line (layout "Button", the default): image, name, price and an add button.
//   offer – { title, price, image }; formatPrice – how the store shows a price
export function LineItemOffer({ offer, formatPrice }) {
  return (
    <div className="sf-LineItemOffer">
      <img className="sf-LineItemOffer__image" src={offer.image} alt="" />
      <div className="sf-LineItemOffer__content">
        <p className="sf-LineItemOffer__title">{offer.title}</p>
        <p>{formatPrice(offer.price)}</p>
      </div>
      <button type="button" className="sf-LineItemOffer__add" aria-label={`Add ${offer.title}`}>
        <Icon source={plusIcon} />
      </button>
    </div>
  );
}

// Cart block offers after the cart lines (layout "Carousel" with a peek of the next card, arrow buttons, card
// style – the defaults): the title, the arrows and one offer card per slide.
//   block – { title, offers: [{ id, title, badge, price, originalPrice, image }] }
export function CartBlockOffers({ block, formatPrice }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const last = block.offers.length - 1;
  const go = (next) => {
    const slides = track.current?.children;
    if (!slides?.[next]) return;
    track.current.scrollTo({ left: slides[next].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' });
    setIndex(next);
  };

  return (
    <section className="sf-CartBlock" aria-label={block.title}>
      <div className="sf-CartBlock__header">
        <h3 className="sf-CartBlock__title">{block.title}</h3>
        <div className="sf-CartBlock__arrows">
          <button type="button" className="sf-CartBlock__arrow" aria-label="Previous offer" disabled={index === 0} onClick={() => go(index - 1)}>
            <Icon source={chevronLeftIcon} />
          </button>
          <button type="button" className="sf-CartBlock__arrow" aria-label="Next offer" disabled={index === last} onClick={() => go(index + 1)}>
            <Icon source={chevronLeftIcon} className="sf-Icon--mirrored" />
          </button>
        </div>
      </div>
      <div className="sf-CartBlock__track" ref={track}>
        {block.offers.map((offer) => (
          <div key={offer.id} className="sf-CartBlock__slide">
            <div className="sf-OfferCard">
              <img className="sf-OfferCard__image" src={offer.image} alt="" />
              <div className="sf-OfferCard__content">
                {offer.badge && <span className="sf-OfferBadge">{offer.badge}</span>}
                <p className="sf-OfferCard__name">{offer.title}</p>
                <p className="sf-OfferCard__price">
                  {offer.originalPrice !== undefined && <s className="sf-OfferCard__original">{formatPrice(offer.originalPrice)}</s>}
                  <span>{formatPrice(offer.price)}</span>
                </p>
              </div>
              <button type="button" className="sf-PrimaryButton sf-OfferCard__add">
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
