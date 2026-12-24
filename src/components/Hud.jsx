import { useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { scrollToSection, useCut } from "../fx/cutContext";
import EyeSigil from "../fx/EyeSigil";
import { fighter, sections } from "../content";

// Fighting-game HUD. The right-hand bar is the visitor's doubts: it drains as
// they scroll through the page.
export default function Hud() {
  const cut = useCut();
  const { scrollYProgress } = useScroll();
  const doubts = useTransform(scrollYProgress, [0, 0.98], [1, 0]);
  const [active, setActive] = useState(sections[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const go = (id) => (e) => {
    e.preventDefault();
    cut(() => scrollToSection(id));
  };

  return (
    <header className="hud">
      <div className="hud__bars wrap">
        <div className="hud__player">
          <span className="hud__name">{fighter.first}</span>
          <div className="hud__bar">
            <i />
          </div>
        </div>
        <a className="hud__logo" href="#fighter" onClick={go("fighter")} aria-label="Back to the top">
          <EyeSigil />
        </a>
        <div className="hud__player hud__player--foe">
          <span className="hud__name">Your doubts</span>
          <div className="hud__bar">
            <motion.i style={{ scaleX: doubts }} />
          </div>
        </div>
      </div>
      <nav className="hud__nav wrap" aria-label="Sections">
        {sections.map(({ id, label }, i) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={go(id)}
            className={active === id ? "is-active" : undefined}
            aria-current={active === id ? "true" : undefined}
          >
            <small>0{i + 1}</small>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
