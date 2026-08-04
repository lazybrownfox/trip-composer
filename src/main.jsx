import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { injectSpeedInsights } from "@vercel/speed-insights";
import App from "./App";
import { startAnalytics } from "./analytics";
import "./styles.css";
import "./typography.css";
import "./art-direction.css";

startAnalytics();
injectSpeedInsights();

createRoot(document.getElementById("root")).render(
  <>
    <App />
    <Analytics />
  </>,
);
