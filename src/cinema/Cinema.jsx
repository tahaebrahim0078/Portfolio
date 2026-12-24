import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defaultStroke, splitRect, toClipPath } from "./cutGeometry";
import { GATES, scenes } from "./sceneList";
import { FrozenMedia, SceneMedia } from "./Media";
import Embers from "./Embers";
import Chrome from "./Chrome";
import Awaken from "./scenes/Awaken";
import Fighter from "./scenes/Fighter";
import Arsenal from "./scenes/Arsenal";
import Gates from "./scenes/Gates";
import Project from "./scenes/Project";
import Final from "./scenes/Final";
import { stages } from "../content";
import { playSlash, playSplit, setSound } from "./sound";

// Length of each beat of a cut, in ms. cinema.css uses the same numbers.
const WIND = 230; // the blink
const SLASH = 150; // the blade crosses the screen
const HOLD = 150; // nothing moves: the cut has not "landed" yet
const SPLIT = 780; // the two halves slide apart

const SCENE_PARTS = { awaken: Awaken, fighter: Fighter, arsenal: Arsenal, gates: Gates, final: Final };

const sceneView = (i) => ({ kind: "scene", i });
const sameView = (a, b) => a.kind === b.kind && a.i === b.i && a.n === b.n;

// Everyone gets the clips except visitors on data-saver. If a browser
// refuses to autoplay one, its still stays on screen.
function canUseVideo() {
  return !navigator.connection?.saveData;
}

// How far a panel can still scroll each way, or null if it cannot scroll.
function scrollRoom(target) {
  const box = target.closest?.("[data-scroll]");
  if (!box || box.scrollHeight <= box.clientHeight + 1) return null;
  return { up: box.scrollTop, down: box.scrollHeight - box.clientHeight - box.scrollTop };
}

// True when a move of dy should scroll the panel instead of changing scene.
const scrollsInside = (room, dy) => !!room && (dy > 0 ? room.down > 1 : room.up > 1);

export default function Cinema() {
  const [view, setView] = useState(sceneView(0));
  const [gate, setGate] = useState(0);
  const [fx, setFx] = useState(null);
  const [play, setPlay] = useState(null); // { id, n }: start that scene's clip
  const [open, setOpen] = useState(false); // the opening lids have lifted
  const [sound, setSoundOn] = useState(false);
  const useVideo = useMemo(canUseVideo, []);

  const viewRef = useRef(view);
  const gateRef = useRef(gate);
  const busy = useRef(false);
  const quietUntil = useRef(0);
  const media = useRef({});
  const timers = useRef([]);
  const stageRef = useRef(null);
  const playCount = useRef(0);

  useEffect(() => {
    viewRef.current = view;
    gateRef.current = gate;
  }, [view, gate]);

  const register = useCallback((id, pick) => {
    if (pick) media.current[id] = pick;
    else delete media.current[id];
  }, []);

  const startClip = useCallback((v) => {
    setPlay(v.kind === "scene" ? { id: scenes[v.i].id, n: ++playCount.current } : null);
  }, []);

  // The cut. `stroke` is the line the visitor drew, or null for the default.
  const cutTo = useCallback(
    (to, stroke) => {
      const from = viewRef.current;
      if (busy.current || sameView(from, to)) return;
      busy.current = true;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const forward = to.kind === "project" || (from.kind === "scene" && to.kind === "scene" && to.i > from.i);
      const [a, b] = stroke ?? defaultStroke(w, h, forward);
      const geom = splitRect(w, h, a, b);
      const source = from.kind === "scene" ? media.current[scenes[from.i].id]?.() : null;

      viewRef.current = to;
      setFx({ from, gate: gateRef.current, geom, w, h, source, phase: "wind", key: performance.now() });
      setView(to);

      const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
      const phase = (name) => setFx((cur) => cur && { ...cur, phase: name });
      at(WIND, () => {
        phase("slash");
        playSlash();
      });
      at(WIND + SLASH, () => phase("hold"));
      at(WIND + SLASH + HOLD, () => {
        phase("split");
        playSplit();
        startClip(to);
      });
      at(WIND + SLASH + HOLD + SPLIT, () => {
        setFx(null);
        timers.current = [];
        busy.current = false;
        quietUntil.current = performance.now() + 350;
        stageRef.current?.querySelector("[data-focus]")?.focus({ preventScroll: true });
      });
    },
    [startClip],
  );

  const goTo = useCallback((i) => cutTo(sceneView(Math.max(0, Math.min(scenes.length - 1, i)))), [cutTo]);

  const step = useCallback(
    (dir) => {
      const v = viewRef.current;
      if (v.kind === "project") {
        if (dir < 0) cutTo(sceneView(GATES));
        return;
      }
      goTo(v.i + dir);
    },
    [cutTo, goTo],
  );

  const openProject = useCallback(
    (n, stroke) => {
      setGate(n);
      gateRef.current = n;
      cutTo({ kind: "project", n }, stroke);
    },
    [cutTo],
  );

  // Opening: lift the lids once the first picture is ready (or after a beat).
  useEffect(() => {
    let done = false;
    const lift = () => {
      if (done) return;
      done = true;
      setOpen(true);
      startClip(sceneView(0));
    };
    const img = new Image();
    img.onload = () => setTimeout(lift, 250);
    img.src = `/scenes/${scenes[0].id}.webp`;
    img.onerror = lift;
    const fallback = setTimeout(lift, 12000);
    return () => {
      done = true;
      clearTimeout(fallback);
    };
  }, [startClip]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Wheel, keys and swipes move between scenes.
  useEffect(() => {
    const ready = () => !busy.current && performance.now() > quietUntil.current;

    // A trackpad sends one long stream of small wheel events per flick, a
    // mouse sends one big event per notch. Add them up, move one scene per
    // gesture, and listen again only once the stream has gone quiet.
    let sum = 0;
    let spent = false;
    let quiet = 0;
    const onWheel = (e) => {
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        sum = 0;
        spent = false;
      }, 220);
      // Whatever arrives while a cut is running is the tail of the gesture
      // that started it, even if the stream stuttered for a moment.
      if (!ready()) spent = true;
      if (spent) return;
      if (scrollsInside(scrollRoom(e.target), e.deltaY)) {
        spent = true; // this gesture belongs to the panel
        return;
      }
      sum += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      if (Math.abs(sum) < 40) return;
      spent = true;
      step(sum > 0 ? 1 : -1);
    };

    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      const onControl = e.target.closest?.("button, a");
      const v = viewRef.current;
      if (e.key === "Escape" && v.kind === "project") cutTo(sceneView(GATES));
      else if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !onControl)) step(1);
      else if (e.key === "ArrowUp" || e.key === "PageUp") step(-1);
      else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(scenes.length - 1);
      else if (v.kind === "project" && e.key === "ArrowRight") openProject((v.n + 1) % stages.length);
      else if (v.kind === "project" && e.key === "ArrowLeft") openProject((v.n - 1 + stages.length) % stages.length);
      else return;
      e.preventDefault();
    };

    let touch = null;
    const onTouchStart = (e) => {
      const t = e.touches[0];
      // Measured now, not at the end: by then the panel has already scrolled.
      touch = e.target.closest?.(".gates__zone") ? null : { y: t.clientY, room: scrollRoom(e.target) };
    };
    const onTouchEnd = (e) => {
      if (!touch) return;
      const dy = touch.y - e.changedTouches[0].clientY;
      const room = touch.room;
      touch = null;
      if (Math.abs(dy) < 60 || scrollsInside(room, dy) || !ready()) return;
      step(dy > 0 ? 1 : -1);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      clearTimeout(quiet);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [cutTo, goTo, openProject, step]);

  // The picture leans a little toward the pointer. Set on the root so the
  // frozen halves of a cut lean exactly the same way.
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const root = document.documentElement.style;
        root.setProperty("--px", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        root.setProperty("--py", (e.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const renderContent = (v, frozen, gateNow) => {
    if (v.kind === "project") {
      return <Project n={v.n} back={() => cutTo(sceneView(GATES))} open={openProject} />;
    }
    const Part = SCENE_PARTS[scenes[v.i].id];
    return (
      <Part
        frozen={frozen}
        next={() => step(1)}
        gate={gateNow}
        setGate={setGate}
        onCut={(stroke) => openProject(gateRef.current, stroke)}
      />
    );
  };

  const index = view.kind === "scene" ? view.i : GATES;
  const currentId = view.kind === "scene" ? scenes[view.i].id : null;
  const travel = fx ? Math.hypot(fx.w, fx.h) * 0.62 : 0;

  return (
    <div className={`cine ${open ? "is-open" : ""} ${fx ? `cine--${fx.phase}` : ""}`}>
      <div className="cine__stage" ref={stageRef}>
        {scenes.map((scene, i) => (
          <SceneMedia
            key={scene.id}
            scene={scene}
            visible={scene.id === currentId}
            play={play?.id === scene.id ? play.n : null}
            useVideo={useVideo}
            near={Math.abs(i - index) <= 1}
            register={register}
          />
        ))}
        <div className="view" key={view.kind === "scene" ? scenes[view.i].id : `project-${view.n}`}>
          {renderContent(view, false, gate)}
        </div>
      </div>

      {fx && (
        <div className="cine__cut" key={fx.key} aria-hidden="true">
          {fx.geom.pieces.map((piece) => (
            <div
              className="piece"
              key={piece.dir}
              style={{
                "--tx": `${(fx.geom.n.x * piece.dir * travel).toFixed(1)}px`,
                "--ty": `${(fx.geom.n.y * piece.dir * travel).toFixed(1)}px`,
                "--rot": `${piece.dir * 3.5}deg`,
              }}
            >
              <div className="piece__clip" style={{ clipPath: toClipPath(piece.poly, fx.w, fx.h) }} inert="">
                {fx.from.kind === "scene" && <FrozenMedia scene={scenes[fx.from.i]} source={fx.source} />}
                <div className="view view--frozen">{renderContent(fx.from, true, fx.gate)}</div>
              </div>
            </div>
          ))}
          <svg className="cine__blade" viewBox={`0 0 ${fx.w} ${fx.h}`} preserveAspectRatio="none">
            <line
              className="cine__blade-glow"
              x1={fx.geom.ends[0].x}
              y1={fx.geom.ends[0].y}
              x2={fx.geom.ends[1].x}
              y2={fx.geom.ends[1].y}
              pathLength="1"
            />
            <line
              className="cine__blade-core"
              x1={fx.geom.ends[0].x}
              y1={fx.geom.ends[0].y}
              x2={fx.geom.ends[1].x}
              y2={fx.geom.ends[1].y}
              pathLength="1"
            />
          </svg>
          <div className="cine__flash" />
        </div>
      )}

      <div className="cine__lid cine__lid--top" aria-hidden="true" />
      <div className="cine__lid cine__lid--bot" aria-hidden="true" />
      <Embers />
      {!open && (
        <p className="cine__loading" role="status">
          Loading
        </p>
      )}
      <Chrome
        index={index}
        inProject={view.kind === "project"}
        goTo={goTo}
        sound={sound}
        toggleSound={() => {
          setSound(!sound);
          setSoundOn(!sound);
          if (!sound) playSlash();
        }}
      />
      <p className="sr-only" role="status">
        {view.kind === "scene" ? `Scene ${view.i + 1} of ${scenes.length}: ${scenes[view.i].label}` : stages[view.n].name}
      </p>
    </div>
  );
}
