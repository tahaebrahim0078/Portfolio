import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { clip, idleClip, still } from "./sceneList";

// The live picture of one scene. Three layers, bottom to top: the still, the
// clip that plays once when the scene opens, and a short seamless loop that
// takes over when the clip ends so the scene never freezes.
// `play` changes each time the scene should start again from frame one.
export function SceneMedia({ scene, visible, play, useVideo, near, register }) {
  const mainRef = useRef(null);
  const idleRef = useRef(null);
  const imgRef = useRef(null);
  const [idleOn, setIdleOn] = useState(false);
  const idleOnRef = useRef(false);

  // What a cut should freeze: whichever layer is on screen right now.
  useEffect(() => {
    register(scene.id, () => {
      const main = mainRef.current;
      if (idleOnRef.current && idleRef.current) return idleRef.current;
      if (main && main.readyState >= 2 && main.currentTime > 0) return main;
      return imgRef.current;
    });
    return () => register(scene.id, null);
  }, [register, scene.id]);

  useEffect(() => {
    const main = mainRef.current;
    const idle = idleRef.current;
    if (!main) return;
    if (play == null) {
      main.pause();
      idle?.pause();
      return;
    }
    idle?.pause();
    idleOnRef.current = false;
    setIdleOn(false);
    main.currentTime = 0;
    main.play().catch(() => {
      /* autoplay refused: the still stays up */
    });
  }, [play]);

  const startIdle = () => {
    const idle = idleRef.current;
    if (!idle) return;
    idle.currentTime = 0;
    idle
      .play()
      .then(() => {
        idleOnRef.current = true;
        setIdleOn(true);
      })
      .catch(() => {
        /* the clip's last frame stays up */
      });
  };

  return (
    <div className="media" style={{ visibility: visible ? "visible" : "hidden", "--focus": scene.focus }}>
      <img ref={imgRef} className="media__pic" src={still(scene.id)} alt="" decoding="async" />
      {useVideo && (
        <>
          <video
            ref={mainRef}
            className="media__pic"
            src={clip(scene.id)}
            poster={still(scene.id)}
            muted
            playsInline
            preload={near ? "auto" : "none"}
            onEnded={startIdle}
            disablePictureInPicture
            tabIndex={-1}
            aria-hidden="true"
          />
          <video
            ref={idleRef}
            className="media__pic"
            style={{ visibility: idleOn ? "inherit" : "hidden" }}
            src={idleClip(scene.id)}
            muted
            loop
            playsInline
            preload={visible ? "auto" : "none"}
            disablePictureInPicture
            tabIndex={-1}
            aria-hidden="true"
          />
        </>
      )}
    </div>
  );
}

// A frozen copy of a scene's picture for the two halves of a cut: the frame
// that was on screen, drawn to a canvas before the browser paints.
export function FrozenMedia({ scene, source }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const canvas = ref.current;
    const from = source;
    if (!from || (from.tagName === "IMG" && !from.complete)) return;
    canvas.width = from.videoWidth || from.naturalWidth || 16;
    canvas.height = from.videoHeight || from.naturalHeight || 9;
    canvas.getContext("2d").drawImage(from, 0, 0, canvas.width, canvas.height);
  }, [source]);

  return (
    <div className="media" style={{ "--focus": scene.focus }}>
      <canvas ref={ref} className="media__pic" width="16" height="9" />
    </div>
  );
}
