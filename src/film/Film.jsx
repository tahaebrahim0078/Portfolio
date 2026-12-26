import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import "../styles/film.css";
import { BACKLOG, BEATS, CLIPS, CUES, FINALE, PROCESS, SERVICES, SPEED, WORK, file, isCompact, mediaBox } from "./beats";
import { Backlog, Blade, Contact, Process, Services, Start } from "./Panels";
import { Projects, ProjectView } from "./Projects";
import FilmChrome from "./FilmChrome";
import Embers from "../cinema/Embers";
import * as audio from "./audio";
import { beatLabels, stages } from "../content";

const LAST = BEATS.length - 1;
const FINALE_CLIP = CLIPS.indexOf("finale");
const clamp = (i) => Math.max(0, Math.min(LAST, i));

// How far a panel can still scroll each way, or null if it cannot scroll.
function scrollRoom(target) {
  const box = target.closest?.("[data-scroll]");
  if (!box || box.scrollHeight <= box.clientHeight + 1) return null;
  return { up: box.scrollTop, down: box.scrollHeight - box.clientHeight - box.scrollTop };
}

// True when a move of dy should scroll the panel instead of moving the film.
// A few stray pixels of overflow are not worth a gesture.
const scrollsInside = (room, dy) => !!room && (dy > 0 ? room.down > 8 : room.up > 8);

// The short loop that keeps a held frame alive. It shows itself only once it
// is really playing, so a slow connection just sees the still.
function Idle({ src, active }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!active) {
      el.pause();
      setOn(false);
      return undefined;
    }
    let live = true;
    el.play()
      .then(() => live && setOn(true))
      .catch(() => {
        /* autoplay refused: the still stays up */
      });
    return () => {
      live = false;
    };
  }, [active]);

  return (
    <video
      ref={ref}
      className={`layer layer--idle ${on ? "is-on" : ""}`}
      src={src}
      muted
      loop
      playsInline
      preload={active ? "auto" : "none"}
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

export default function Film() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const [beat, setBeat] = useState(0); // where the visitor is, or is heading
  const [base, setBase] = useState(0); // the beat whose held frame is underneath
  const [clip, setClip] = useState(null); // index of the clip that is running
  const [shown, setShown] = useState(null); // index of the clip that is on screen
  const [burst, setBurst] = useState(false); // the cards have burst: show the work
  const [instant, setInstant] = useState(false); // the work was reached without the film
  const [project, setProject] = useState(null);
  const [ready, setReady] = useState(false);
  const [sound, setSoundOn] = useState(false);
  const [slash, setSlash] = useState(null); // the line the visitor drew

  // Decided once: swapping a video's file mid-visit would restart it.
  const useVideo = useMemo(() => !navigator.connection?.saveData, []);
  const small = useMemo(
    () =>
      isCompact(window.innerWidth, window.innerHeight) || /^(slow-)?[23]g$/.test(navigator.connection?.effectiveType ?? ""),
    [],
  );

  const rootRef = useRef(null);
  const clipEls = useRef([]);
  const beatRef = useRef(0);
  const clipRef = useRef(null);
  const shownRef = useRef(null);
  const burstRef = useRef(false);
  const projectRef = useRef(null);
  const marks = useRef({});
  const watchdog = useRef(0);
  const coverTimer = useRef(0);
  const quietUntil = useRef(0);

  const compact = isCompact(size.w, size.h);

  const showProject = useCallback((n) => {
    projectRef.current = n;
    setProject(n);
  }, []);

  // Arrive at a beat: at the end of its clip (`played`), or straight away.
  const land = useCallback(
    (to, played = false) => {
      const running = clipRef.current;
      clearTimeout(watchdog.current);
      clearTimeout(coverTimer.current);
      if (running != null) clipEls.current[running]?.pause();
      // A clip that was cut short takes its sound with it.
      if (!played) audio.stop();
      clipRef.current = null;
      beatRef.current = to;
      setClip(null);
      setBeat(to);
      setBase(to);
      showProject(null);
      if (to === WORK) {
        if (!burstRef.current) setInstant(true);
        burstRef.current = true;
        setBurst(true);
      } else {
        burstRef.current = false;
        setBurst(false);
      }
      const uncover = () => {
        shownRef.current = null;
        setShown(null);
      };
      // The clip's last frame stays up while the held frame fades in under it.
      if (played) coverTimer.current = setTimeout(uncover, 520);
      else uncover();
      // Hold the new stop for a moment, so leftover scroll does not carry on.
      quietUntil.current = performance.now() + (played ? 900 : 500);
    },
    [showProject],
  );

  // Run the clip that leads from beat i to beat i + 1.
  const playClip = useCallback(
    (i, from = 0) => {
      const el = clipEls.current[i];
      if (!useVideo || !el) {
        land(i + 1);
        return;
      }
      clearTimeout(watchdog.current);
      clearTimeout(coverTimer.current);
      clipRef.current = i;
      beatRef.current = i + 1;
      shownRef.current = null;
      burstRef.current = false;
      marks.current = {};
      setClip(i);
      setBeat(i + 1);
      setShown(null);
      setBurst(false);
      el.currentTime = from;
      el.playbackRate = SPEED[CLIPS[i]] ?? 1;
      el.play().catch(() => clipRef.current === i && land(i + 1));
      // Never leave the visitor on a frozen screen: no picture, no wait.
      watchdog.current = setTimeout(() => {
        if (clipRef.current === i && shownRef.current !== i) land(i + 1);
      }, 2500);
    },
    [land, useVideo],
  );

  const clipEvents = (i) => ({
    onPlaying: () => {
      if (clipRef.current !== i) return;
      clearTimeout(watchdog.current);
      const el = clipEls.current[i];
      const show = () => {
        if (clipRef.current !== i) return;
        shownRef.current = i;
        setShown(i);
      };
      if (el.requestVideoFrameCallback) el.requestVideoFrameCallback(show);
      else requestAnimationFrame(show);
    },
    onWaiting: () => {
      // A stall once the clip is on screen gets a little patience; a clip
      // that has not shown a frame yet stays on its first, shorter deadline.
      if (clipRef.current !== i || shownRef.current !== i) return;
      clearTimeout(watchdog.current);
      watchdog.current = setTimeout(() => clipRef.current === i && land(i + 1), 4000);
    },
    onEnded: () => clipRef.current === i && land(i + 1, true),
  });

  const step = useCallback(
    (dir) => {
      if (projectRef.current != null) {
        if (dir < 0) showProject(null);
        return;
      }
      // A clip always plays to its end. An eager hand sends more scroll than
      // one move needs, and that extra must not skip the film. Skipping is a
      // deliberate act: the skip button or the section links.
      if (clipRef.current != null) return;
      const from = beatRef.current;
      const to = clamp(from + dir);
      if (to === from) return;
      if (dir > 0 && CLIPS[from]) playClip(from);
      else land(to);
    },
    [land, playClip, showProject],
  );

  const goTo = useCallback(
    (i) => {
      const to = clamp(i);
      if (clipRef.current == null && projectRef.current == null && to === beatRef.current) return;
      land(to);
    },
    [land],
  );

  // The visitor's own cut at the task wall. With a drawn line the film skips
  // the wind-up, so the slash answers the hand.
  const cut = useCallback(
    (stroke) => {
      if (clipRef.current != null || beatRef.current !== BACKLOG) return;
      if (stroke) {
        const [a, b] = stroke;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        setSlash({ x1: a.x - dx * 3, y1: a.y - dy * 3, x2: b.x + dx * 3, y2: b.y + dy * 3, key: performance.now() });
      }
      playClip(BACKLOG, stroke && useVideo ? FINALE.cutFrom : 0);
    },
    [playClip, useVideo],
  );

  // Sounds and the burst are tied to the film's own clock, not to a timer.
  useEffect(() => {
    if (clip == null) return undefined;
    const el = clipEls.current[clip];
    const m = marks.current;
    // A clip that starts part-way in has already passed its earlier sounds.
    const cues = (CUES[CLIPS[clip]] ?? []).filter((c) => c.at >= el.currentTime - 0.05);
    let raf = 0;
    const tick = () => {
      const t = el.currentTime;
      for (const c of cues) {
        if (!m[c.cue] && t >= c.at) {
          m[c.cue] = true;
          audio.play(c.cue, t);
        }
      }
      if (clip === FINALE_CLIP && !m.shown && t >= FINALE.burst) {
        m.shown = true;
        burstRef.current = true;
        setInstant(false);
        setBurst(true);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [clip]);

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // If the first picture never arrives, open anyway.
  useEffect(() => {
    const fallback = setTimeout(() => setReady(true), 8000);
    return () => clearTimeout(fallback);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(watchdog.current);
      clearTimeout(coverTimer.current);
    },
    [],
  );

  // Wheel, keys and swipes move the film.
  useEffect(() => {
    const ready = () => performance.now() > quietUntil.current;

    // A trackpad sends one long stream of small wheel events per flick, a
    // mouse sends one big event per notch. Add them up, move once per
    // gesture, and listen again only once the stream has gone quiet.
    let sum = 0;
    let spent = false;
    let quiet = 0;
    // The browser may scroll the words before it reports the wheel, so where
    // the panel stands cannot say whose move this was. A panel that has just
    // moved owns the gesture: the film waits for the next one.
    let seenBox = null;
    let seenTop = 0;
    let scrolledAt = 0;
    const onScroll = (e) => {
      if (!e.target.hasAttribute?.("data-scroll")) return;
      scrolledAt = performance.now();
      seenBox = e.target;
      seenTop = e.target.scrollTop;
    };
    const justScrolled = (target) => {
      const box = target.closest?.("[data-scroll]") ?? null;
      const moved = !!box && box === seenBox && Math.abs(box.scrollTop - seenTop) > 1;
      seenBox = box;
      seenTop = box ? box.scrollTop : 0;
      return moved || (!!box && performance.now() - scrolledAt < 180);
    };
    const onWheel = (e) => {
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        sum = 0;
        spent = false;
      }, 220);
      if (!ready()) spent = true;
      if (spent) return;
      if (justScrolled(e.target) || scrollsInside(scrollRoom(e.target), e.deltaY)) {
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
      const open = projectRef.current;
      // A held key repeats many times a second: only the first press moves.
      const move = (dir) => !e.repeat && ready() && step(dir);
      if (e.key === "Escape" && open != null) showProject(null);
      else if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !onControl)) move(1);
      else if (e.key === "ArrowUp" || e.key === "PageUp") move(-1);
      else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(LAST);
      else if (open != null && e.key === "ArrowRight") showProject((open + 1) % stages.length);
      else if (open != null && e.key === "ArrowLeft") showProject((open - 1 + stages.length) % stages.length);
      else return;
      e.preventDefault();
    };

    let touch = null;
    const onTouchStart = (e) => {
      const t = e.touches[0];
      // Measured now, not at the end: by then the panel has already scrolled.
      touch = e.target.closest?.(".cutzone") ? null : { y: t.clientY, room: scrollRoom(e.target) };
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
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      clearTimeout(quiet);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [goTo, showProject, step]);

  // Which words are on screen: none while a clip runs, except that the work
  // appears the moment the cards burst, while the film is still going.
  const panel = clip == null ? beat : beat === WORK && burst ? WORK : null;

  // Keyboard and screen-reader users land on the new heading.
  useEffect(() => {
    if (panel == null) return;
    const scope = project != null ? ".pview" : ".film__panel";
    rootRef.current?.querySelector(`${scope} [data-focus]`)?.focus({ preventScroll: true });
  }, [panel, project]);

  const box = mediaBox(size.w, size.h, BEATS[beat]);
  const workBox = useMemo(() => mediaBox(size.w, size.h, BEATS[WORK]), [size.w, size.h]);

  const toggleSound = () => {
    audio.setSound(!sound);
    setSoundOn(!sound);
    if (!sound) audio.play("click");
  };

  const renderPanel = () => {
    switch (panel) {
      case 0:
        return <Start toWork={() => goTo(WORK)} toContact={() => goTo(LAST)} sound={sound} toggleSound={toggleSound} />;
      case 1:
        return <Blade />;
      case BACKLOG:
        return <Backlog onCut={cut} />;
      case WORK:
        return <Projects box={workBox} instant={instant} open={showProject} />;
      case SERVICES:
        return <Services />;
      case PROCESS:
        return <Process toContact={() => goTo(LAST)} />;
      case LAST:
        return <Contact />;
      default:
        return null;
    }
  };

  return (
    <div
      ref={rootRef}
      className={`film ${compact ? "film--compact" : ""} ${ready ? "is-ready" : ""}`}
      style={{ "--band": `${box.band}px` }}
    >
      <div className="film__band">
        <div
          className="film__media"
          style={{
            width: box.bw,
            height: box.bh,
            transform: `translate(${box.x.toFixed(1)}px, ${box.y.toFixed(1)}px) scale(${box.z})`,
          }}
        >
          {BEATS.map((b, i) => (
            <img
              key={b.id}
              className={`layer layer--still ${base === i ? "is-on" : ""}`}
              src={file(b.still, small, "webp")}
              alt=""
              decoding="async"
              onLoad={i === 0 ? () => setReady(true) : undefined}
              onError={i === 0 ? () => setReady(true) : undefined}
            />
          ))}
          {useVideo &&
            BEATS.map(
              (b, i) =>
                b.idle && (
                  <Idle
                    key={b.id}
                    src={file(b.idle, small, "mp4")}
                    active={ready && base === i && clip == null && project == null}
                  />
                ),
            )}
          {useVideo &&
            CLIPS.map((name, i) => (
              <video
                key={name}
                ref={(el) => (clipEls.current[i] = el)}
                className={`layer layer--clip ${shown === i ? "is-on" : ""}`}
                src={file(name, small, "mp4")}
                muted
                playsInline
                preload={i === beat || i === beat + 1 ? "auto" : "none"}
                disablePictureInPicture
                tabIndex={-1}
                aria-hidden="true"
                {...clipEvents(i)}
              />
            ))}
        </div>
        <div className="film__shade" data-panel={panel == null ? "none" : BEATS[panel].id} data-instant={instant || undefined} />
      </div>

      <Embers className="film__embers" />

      <div className="film__panel" key={panel ?? "none"} inert={project != null ? "" : undefined}>
        {renderPanel()}
      </div>

      {slash && (
        <svg className="fslash" key={slash.key} aria-hidden="true" onAnimationEnd={() => setSlash(null)}>
          <line x1={slash.x1} y1={slash.y1} x2={slash.x2} y2={slash.y2} />
        </svg>
      )}

      <AnimatePresence>
        {project != null && <ProjectView n={project} close={() => showProject(null)} open={showProject} />}
      </AnimatePresence>

      <FilmChrome
        beat={beat}
        moving={clip != null}
        inProject={project != null}
        goTo={goTo}
        sound={sound}
        toggleSound={toggleSound}
      />

      <div className="film__veil" aria-hidden="true">
        {!ready && <span>Loading</span>}
      </div>

      <p className="sr-only" role="status">
        {project != null
          ? stages[project].name
          : `Section ${beat + 1} of ${BEATS.length}: ${beatLabels[beat]}`}
      </p>
    </div>
  );
}
