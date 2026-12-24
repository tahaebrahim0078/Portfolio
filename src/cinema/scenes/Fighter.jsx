import { fighter } from "../../content";

export default function Fighter({ next }) {
  return (
    <section className="scene scene--left" aria-label="The fighter">
      <div className="panel" data-scroll>
        <p className="eyebrow rise" style={{ "--d": 0 }}>
          Scene 02 <i>{"//"}</i> The fighter
        </p>
        <h2 className="display rise" style={{ "--d": 1 }} data-focus tabIndex={-1}>
          {fighter.first}
          <span>{fighter.last}</span>
        </h2>
        <p className="tag rise" style={{ "--d": 2 }}>
          <span>{fighter.title}</span>
        </p>
        <p className="lead rise" style={{ "--d": 3 }}>
          {fighter.bio}
        </p>
        <dl className="stats rise" style={{ "--d": 4 }}>
          {fighter.stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <div className="row rise" style={{ "--d": 5 }}>
          <button type="button" className="btn" onClick={next}>
            <span>See the arsenal ↓</span>
          </button>
          <ul className="socials">
            {fighter.socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer">
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
