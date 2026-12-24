import EyeSigil from "../fx/EyeSigil";
import { fighter } from "../content";
import { scenes } from "./sceneList";

// Everything that stays put while scenes are cut: brand, scene list, the
// "doubts" bar that empties scene by scene, and the way out to the plain site.
export default function Chrome({ index, inProject, goTo, sound, toggleSound }) {
  const left = scenes.length - 1 - index;

  return (
    <div className="chrome">
      <button type="button" className="chrome__brand" onClick={() => goTo(0)} aria-label="Back to the first scene">
        <EyeSigil />
        <span>
          {fighter.first} {fighter.last}
        </span>
      </button>

      <div className="chrome__tools">
        <button type="button" aria-pressed={sound} onClick={toggleSound}>
          Sound: {sound ? "on" : "off"}
        </button>
        <a href="?plain">Plain version</a>
      </div>

      <nav className="chrome__nav" aria-label="Scenes">
        <ol>
          {scenes.map((scene, i) => (
            <li key={scene.id}>
              <button
                type="button"
                className={i === index ? "is-active" : undefined}
                aria-current={i === index ? "step" : undefined}
                aria-label={`Scene ${i + 1}: ${scene.label}`}
                onClick={() => goTo(i)}
              >
                <small>0{i + 1}</small>
                <span>{scene.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="chrome__doubts" role="img" aria-label={`Your doubts: ${left} of ${scenes.length - 1} left`}>
        <span>{left ? "Your doubts" : "Doubts: none"}</span>
        <div>
          {scenes.slice(1).map((scene, i) => (
            <i key={scene.id} className={i < left ? "on" : undefined} />
          ))}
        </div>
      </div>

      {!inProject && index < scenes.length - 1 && (
        <p className="chrome__scroll" aria-hidden="true">
          Scroll <i>↓</i>
        </p>
      )}

      <span className="chrome__kanji" aria-hidden="true" key={scenes[index].id}>
        {scenes[index].kanji}
      </span>
    </div>
  );
}
