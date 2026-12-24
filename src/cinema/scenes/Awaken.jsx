import { fighter } from "../../content";

export default function Awaken({ next }) {
  return (
    <section className="scene scene--awaken" aria-label="Opening">
      <div className="awaken">
        <p className="eyebrow rise" style={{ "--d": 0 }}>
          A portfolio in five scenes
        </p>
        <h1 className="awaken__name rise" style={{ "--d": 1 }} data-focus tabIndex={-1}>
          {fighter.first} <span>{fighter.last}</span>
        </h1>
        <p className="awaken__title rise" style={{ "--d": 2 }}>
          {fighter.title}
        </p>
        <button type="button" className="btn rise" style={{ "--d": 3 }} onClick={next}>
          <span>Begin ↓</span>
        </button>
        <p className="awaken__hint rise" style={{ "--d": 4 }}>
          Scroll, swipe or use the arrow keys
        </p>
      </div>
    </section>
  );
}
