import { useRef } from "react";
import { useInView } from "framer-motion";
import SectionTitle from "./SectionTitle";
import { stages } from "../content";

// Each project is a boss. When its card scrolls into view it takes a slash,
// its HP drains, and it is stamped K.O.
function Stage({ stage, index }) {
  const ref = useRef(null);
  const beaten = useInView(ref, { once: true, amount: 0.5 });
  const no = String(index + 1).padStart(2, "0");

  return (
    <article ref={ref} className={`stage ${beaten ? "is-ko" : ""}`}>
      <div className="stage__shot">
        <img src={stage.img} alt={`Screenshot of ${stage.name}`} loading="lazy" width="1200" height="750" />
        <span className="stage__slash" aria-hidden="true" />
        <span className="stage__ko" aria-hidden="true">
          K.O.
        </span>
      </div>
      <div className="stage__body">
        <div className="stage__meta">
          <span className="stage__no">Stage {no}</span>
          <span className="stage__hp" aria-hidden="true">
            <i />
          </span>
        </div>
        <h3 className="stage__name">{stage.name}</h3>
        <p className="stage__blurb">{stage.blurb}</p>
        <ul className="stage__tags">
          {stage.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="stage__links">
          <a className="btn btn--sm" href={stage.live} target="_blank" rel="noreferrer">
            <span>
              Enter stage ↗<span className="sr-only"> — {stage.name} live site</span>
            </span>
          </a>
          <a className="btn btn--sm btn--ghost" href={stage.source} target="_blank" rel="noreferrer">
            <span>
              Source<span className="sr-only"> code of {stage.name}</span>
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Stages() {
  return (
    <section id="stages" className="section stages" tabIndex={-1}>
      <div className="wrap">
        <SectionTitle no="03" jp="戦">
          Stage select
        </SectionTitle>
        <p className="title__sub">Six bosses, all defeated. Pick a stage to see the fight.</p>
        <div className="stages__grid">
          {stages.map((stage, i) => (
            <Stage key={stage.name} stage={stage} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
