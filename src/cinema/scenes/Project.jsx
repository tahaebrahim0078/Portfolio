import { stages } from "../../content";

// What is behind a gate: one project, full screen.
export default function Project({ n, back, open }) {
  const stage = stages[n];
  const total = stages.length;
  const pad = (v) => String(v).padStart(2, "0");

  return (
    <section className="scene project" aria-label={`Project: ${stage.name}`}>
      <div className="project__bg" style={{ backgroundImage: `url(${stage.img})` }} aria-hidden="true" />
      <div className="project__grid" data-scroll>
        <a className="project__shot rise" style={{ "--d": 0 }} href={stage.live} target="_blank" rel="noreferrer">
          <span className="project__bar" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <img src={stage.img} alt={`Screenshot of ${stage.name}`} width="1200" height="750" />
        </a>
        <div className="project__info">
          <p className="eyebrow rise" style={{ "--d": 1 }}>
            Gate {pad(n + 1)} <i>{"//"}</i> Cut open
          </p>
          <h2 className="display display--sm rise" style={{ "--d": 2 }} data-focus tabIndex={-1}>
            {stage.name}
          </h2>
          <p className="lead rise" style={{ "--d": 3 }}>
            {stage.blurb}
          </p>
          <ul className="chips rise" style={{ "--d": 4 }}>
            {stage.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <div className="row rise" style={{ "--d": 5 }}>
            <a className="btn" href={stage.live} target="_blank" rel="noreferrer">
              <span>Visit the site ↗</span>
            </a>
            <a className="btn btn--ghost" href={stage.source} target="_blank" rel="noreferrer">
              <span>Source</span>
            </a>
          </div>
          <div className="project__nav rise" style={{ "--d": 6 }}>
            <button type="button" onClick={back}>
              ← Back to the gates
            </button>
            <button type="button" onClick={() => open((n + 1) % total)}>
              Next gate →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
