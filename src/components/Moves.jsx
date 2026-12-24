import { useState } from "react";
import { motion } from "framer-motion";
import SectionTitle from "./SectionTitle";
import { moves } from "../content";

const SEGMENTS = 10;

function MoveGroup({ group, index }) {
  const [charged, setCharged] = useState(false);
  return (
    <motion.article
      className={`moves__group ${charged ? "is-charged" : ""}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.2, 0.9, 0.2, 1] }}
      onViewportEnter={() => setCharged(true)}
    >
      <header className="moves__head">
        <h3>{group.group}</h3>
        <p>{group.note}</p>
      </header>
      <ul>
        {group.items.map((move) => (
          <li className="move" key={move.name}>
            <div className="move__row">
              <span className="move__name">{move.name}</span>
              <span className="move__input" aria-hidden="true">
                {move.input}
              </span>
            </div>
            <div className="move__bar" role="img" aria-label={`Power ${move.power} out of ${SEGMENTS}`}>
              {Array.from({ length: SEGMENTS }, (_, n) => (
                <i key={n} className={n < move.power ? "on" : undefined} style={{ "--i": n }} />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

export default function Moves() {
  return (
    <section id="moves" className="section moves" tabIndex={-1}>
      <div className="wrap">
        <SectionTitle no="02" jp="技">
          Move list
        </SectionTitle>
        <p className="title__sub">The tools I fight with. The button inputs are just for show.</p>
        <div className="moves__grid">
          {moves.map((group, i) => (
            <MoveGroup key={group.group} group={group} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
