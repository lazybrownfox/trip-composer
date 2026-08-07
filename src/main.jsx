import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import App from "./App";
import { startAnalytics } from "./analytics";
import "./styles.css";
import "./typography.css";
import "./art-direction.css";

startAnalytics();

createRoot(document.getElementById("root")).render(
  <>
    <App />
    <Analytics />
    <SpeedInsights />
  </>,
);
