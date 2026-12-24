import { lazy, Suspense, useEffect } from "react";

// Three versions of the site, each loaded only when asked for:
//   default  the film (dark room, laptop to katana)
//   ?anime   the earlier five-scene anime cut
//   ?plain   an ordinary page; also what "reduce motion" visitors get
const Film = lazy(() => import("./film/Film"));
const Cinema = lazy(() => import("./cinema/Cinema"));
const PlainSite = lazy(() => import("./PlainSite"));

function pickMode() {
  const query = new URLSearchParams(window.location.search);
  if (query.has("plain")) return "plain";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "plain";
  return query.has("anime") ? "anime" : "film";
}

const mode = pickMode();

const loading = (
  <p
    style={{
      position: "fixed",
      inset: 0,
      display: "grid",
      placeItems: "center",
      margin: 0,
      background: "#000",
      color: "#e60033",
      font: "700 12px/1 system-ui, sans-serif",
      letterSpacing: ".4em",
      textTransform: "uppercase",
    }}
  >
    Loading
  </p>
);

export default function App() {
  useEffect(() => {
    document.documentElement.classList.toggle("cinema", mode === "anime");
    document.documentElement.classList.toggle("film", mode === "film");
  }, []);

  return (
    <Suspense fallback={loading}>
      {mode === "plain" ? <PlainSite /> : mode === "anime" ? <Cinema /> : <Film />}
    </Suspense>
  );
}
