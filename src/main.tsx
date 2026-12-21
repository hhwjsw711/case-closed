import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import "@fontsource/special-elite"; import "@fontsource/caveat/500.css"; import "@fontsource/caveat/700.css"; import "@fontsource/courier-prime"; import "@fontsource/vt323"; import "@fontsource/old-standard-tt"; import "@fontsource/old-standard-tt/700.css"; import "@fontsource/oswald/600.css";
import "./styles.css"; import "./cinema.css";
import { App } from "./App";
const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);
createRoot(document.getElementById("root")!).render(<StrictMode><ConvexProvider client={convex}><App /></ConvexProvider></StrictMode>);
