import { beatLabels, fighter } from "../content";
import { WORK } from "./beats";

// What stays on screen through the whole film: the name, the list of stops,
// the sound switch, a way to skip the film, and the other versions of the site.
export default function FilmChrome({ beat, moving, inProject, goTo, sound, toggleSound }) {
  const canSkip = !inProject && (beat < WORK || (moving && beat === WORK));

  return (
    <div className="fchrome">
      <button type="button" className="fchrome__brand" onClick={() => goTo(0)} aria-label="Back to the start">
        <i aria-hidden="true" />
        <span>
          {fighter.first} {fighter.last}
        </span>
      </button>

      <div className="fchrome__tools">
        {canSkip && (
          <button type="button" className="fchrome__skip" onClick={() => goTo(WORK)}>
            Skip to the work →
          </button>
        )}
        <button type="button" aria-pressed={sound} onClick={toggleSound}>
          Sound: {sound ? "on" : "off"}
        </button>
        <a href="?anime">Anime cut</a>
        <a href="?plain">Plain version</a>
      </div>

      <nav className="fchrome__nav" aria-label="Sections">
        <ol>
          {beatLabels.map((label, i) => (
            <li key={label}>
              <button
                type="button"
                className={i === beat ? "is-active" : undefined}
                aria-current={i === beat ? "step" : undefined}
                aria-label={`${i + 1}: ${label}`}
                onClick={() => goTo(i)}
              >
                <span>{label}</span>
                <i aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {!inProject && !moving && beat < 2 && (
        <p className="fchrome__scroll" aria-hidden="true">
          Scroll <i>↓</i>
        </p>
      )}
    </div>
  );
}
