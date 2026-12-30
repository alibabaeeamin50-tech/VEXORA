import React from "react";
import ReactDOM from "react-dom/client";

import "@fontsource-variable/vazirmatn";

import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/charts.css";
import "./styles/shell.css";
import "./styles/dashboard.css";
import "./styles/module-pages.css";
import "./styles/trading.css";
import "./styles/auth.css";
import "./styles/landing.css";

import App from "./App";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
