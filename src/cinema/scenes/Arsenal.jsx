import { moves } from "../../content";

// Every skill is a blade; its length is the move's power.
export default function Arsenal() {
  return (
    <section className="scene scene--right" aria-label="The arsenal">
      <div className="panel" data-scroll>
        <p className="eyebrow rise" style={{ "--d": 0 }}>
          Scene 03 <i>{"//"}</i> The arsenal
        </p>
        <h2 className="display display--sm rise" style={{ "--d": 1 }} data-focus tabIndex={-1}>
          Every blade <span>answers</span>
        </h2>
        <div className="blades">
          {moves.map((group, g) => (
            <div className="blades__group rise" style={{ "--d": 2 + g }} key={group.group}>
              <h3>
                {group.group} <small>{group.note}</small>
              </h3>
              <ul>
                {group.items.map((move, i) => (
                  <li key={move.name} style={{ "--power": move.power / 10, "--i": i }}>
                    <span className="blades__name">{move.name}</span>
                    <span className="blades__blade" role="img" aria-label={`Power ${move.power} out of 10`}>
                      <i />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
