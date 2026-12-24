import { useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { filmCopy, stages } from "../content";
import { CARD_RECTS, toScreen } from "./beats";

const pad = (v) => String(v).padStart(2, "0");
const EASE = "cubic-bezier(0.16, 0.84, 0.24, 1)";

// The projects. Each one starts exactly on top of a task card in the film's
// last frame, looking like that card, then flies to its place in the grid
// and turns into a screenshot.
export function Projects({ box, instant, open }) {
  const copy = filmCopy.work;
  const pane = useRef(null);
  const cards = useRef([]);
  const start = useRef({ box, instant });

  // Before the first paint: measure where each card sits in the layout and
  // play it in from its task card. Only on arrival, never on a resize.
  useLayoutEffect(() => {
    const { box: frame, instant: fast } = start.current;
    const duration = fast ? 550 : 1150;
    const gap = fast ? 40 : 110;
    const running = cards.current.flatMap((el, i) => {
      if (!el?.animate) return [];
      const at = el.getBoundingClientRect();
      const from = toScreen(CARD_RECTS[i], frame);
      const timing = { duration, delay: i * gap, easing: EASE, fill: "backwards" };
      const flight = el.animate(
        [
          {
            transform: `translate(${from.x - at.left}px, ${from.y - at.top}px) scale(${from.w / at.width}, ${from.h / at.height}) rotate(${i % 2 ? 5 : -6}deg)`,
          },
          { transform: "none" },
        ],
        timing,
      );
      const glass = el.querySelector(".card__glass").animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }],
        { ...timing, easing: "ease-out", fill: "both" },
      );
      return [flight, glass];
    });
    // The cards start outside this panel, on the film. A scrolling box would
    // clip them, so it only becomes one once they have all landed.
    const el = pane.current;
    el.classList.add("is-flying");
    let live = true;
    const landed = () => live && el.classList.remove("is-flying");
    Promise.all(running.map((a) => a.finished)).then(landed, landed);
    return () => {
      landed();
      live = false;
      running.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <section ref={pane} className="pane pane--work" aria-label="Projects" data-scroll>
      <header className="work__head">
        <p className="up eyebrow-f" style={{ "--d": instant ? 0 : 5 }}>
          {copy.eyebrow}
        </p>
        <h2 className="up title-f title-f--sm" style={{ "--d": instant ? 1 : 6 }} data-focus tabIndex={-1}>
          {copy.title}
        </h2>
      </header>
      <ul className="work__grid">
        {stages.map((stage, i) => (
          <li key={stage.name}>
            <button
              type="button"
              className="card"
              ref={(el) => (cards.current[i] = el)}
              onClick={() => open(i)}
              aria-label={`Open project ${i + 1}: ${stage.name}`}
            >
              <span className="card__in">
                <img src={stage.img} alt="" width="1200" height="750" decoding="async" />
                <span className="card__name">
                  <small>{pad(i + 1)}</small>
                  {stage.name}
                </span>
                <span className="card__glass" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// One project, full screen, opened with a cut across the screen.
export function ProjectView({ n, close, open }) {
  const stage = stages[n];
  const total = stages.length;

  return (
    <motion.div
      className="pview"
      role="dialog"
      aria-modal="true"
      aria-label={`Project: ${stage.name}`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="pview__sheet" key={n}>
        <div className="pview__bg" style={{ backgroundImage: `url(${stage.img})` }} aria-hidden="true" />
        <div className="pview__grid" data-scroll>
          <a className="pview__shot up" style={{ "--d": 1 }} href={stage.live} target="_blank" rel="noreferrer">
            <img src={stage.img} alt={`Screenshot of ${stage.name}`} width="1200" height="750" />
          </a>
          <div className="pview__info">
            <p className="up eyebrow-f" style={{ "--d": 2 }}>
              Project {pad(n + 1)} / {pad(total)}
            </p>
            <h2 className="up title-f" style={{ "--d": 3 }} data-focus tabIndex={-1}>
              {stage.name}
            </h2>
            <p className="up lead-f" style={{ "--d": 4 }}>
              {stage.blurb}
            </p>
            <ul className="up tags-f" style={{ "--d": 5 }}>
              {stage.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className="up row-f" style={{ "--d": 6 }}>
              <a className="fbtn" href={stage.live} target="_blank" rel="noreferrer">
                Visit the site ↗
              </a>
              <a className="fbtn fbtn--ghost" href={stage.source} target="_blank" rel="noreferrer">
                Source
              </a>
            </div>
            <div className="up pview__nav" style={{ "--d": 7 }}>
              <button type="button" onClick={close}>
                ← All projects
              </button>
              <button type="button" onClick={() => open((n + 1) % total)}>
                Next project →
              </button>
            </div>
          </div>
        </div>
        <span className="pview__blade" aria-hidden="true" />
      </div>
    </motion.div>
  );
}
