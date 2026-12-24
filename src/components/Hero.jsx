import { motion } from "framer-motion";
import { scrollToSection, useCut } from "../fx/cutContext";
import EyeSigil from "../fx/EyeSigil";
import { fighter } from "../content";

const rise = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.08 * i, duration: 0.5, ease: [0.2, 0.9, 0.2, 1] } }),
};

export default function Hero() {
  const cut = useCut();
  const go = (id) => (e) => {
    e.preventDefault();
    cut(() => scrollToSection(id));
  };

  return (
    <section id="fighter" className="hero" tabIndex={-1}>
      <div className="hero__grid wrap">
        <motion.div className="hero__copy" initial="hidden" animate="show">
          <motion.p className="hero__eyebrow" variants={rise} custom={0}>
            Player 1 <span aria-hidden="true">{"//"}</span> Fighter selected
          </motion.p>
          <motion.h1 className="hero__name" variants={rise} custom={1}>
            <span>{fighter.first} </span>
            <span className="hero__name--outline">{fighter.last}</span>
          </motion.h1>
          <motion.p className="hero__title" variants={rise} custom={2}>
            <span>{fighter.title}</span>
          </motion.p>
          <motion.p className="hero__bio" variants={rise} custom={3}>
            {fighter.bio}
          </motion.p>

          <motion.dl className="hero__stats" variants={rise} custom={4}>
            {fighter.stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.div className="hero__cta" variants={rise} custom={5}>
            <a className="btn" href="#stages" onClick={go("stages")}>
              <span>Stage select</span>
            </a>
            <a className="btn btn--ghost" href="#challenge" onClick={go("challenge")}>
              <span>Challenge me</span>
            </a>
          </motion.div>

          <motion.ul className="hero__socials" variants={rise} custom={6}>
            {fighter.socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer">
                  {social.label}
                </a>
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          className="hero__art"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.2, 0.9, 0.2, 1] }}
        >
          <div className="hero__panel" aria-hidden="true" />
          <div className="hero__sun" aria-hidden="true" />
          <span className="hero__kanji" aria-hidden="true">
            一閃
          </span>
          <img
            className="hero__fighter"
            src="/fighter.webp"
            width="1071"
            height="1400"
            alt="Illustrated anime swordsman in black with a red scarf, the mascot of this portfolio"
          />
          <div className="hero__eye">
            <EyeSigil track />
            <span>Debugger&apos;s eye</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
