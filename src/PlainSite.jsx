import { MotionConfig } from "framer-motion";
import CutProvider from "./fx/CutProvider";
import HitFx from "./fx/HitFx";
import Hud from "./components/Hud";
import Hero from "./components/Hero";
import Moves from "./components/Moves";
import Stages from "./components/Stages";
import Service from "./components/Service";
import Challenge from "./components/Challenge";
import Footer from "./components/Footer";

// The ordinary scrolling page: the same content without the scenes. Shown to
// visitors who ask for less motion, and from the "Plain version" link.
export default function PlainSite() {
  return (
    <MotionConfig reducedMotion="user">
      <CutProvider>
        <div className="site">
          <Hud />
          <main>
            <Hero />
            <Moves />
            <Stages />
            <Service />
            <Challenge />
          </main>
          <Footer />
        </div>
        <HitFx />
      </CutProvider>
    </MotionConfig>
  );
}
