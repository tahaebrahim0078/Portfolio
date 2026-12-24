import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource/chakra-petch/latin-400.css";
import "@fontsource/chakra-petch/latin-500.css";
import "@fontsource/chakra-petch/latin-700.css";
import "./styles/base.css";
import "./styles/fx.css";
import "./styles/sections.css";
import "./styles/cinema.css";
import App from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
