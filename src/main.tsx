import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import "@fontsource/special-elite"; import "@fontsource/courier-prime"; import "@fontsource/vt323"; import "@fontsource/oswald/600.css";
import "./styles.css"; import "./cinema.css"; import "./opening.css";
import { App } from "./App";
const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL);
createRoot(document.getElementById("root")!).render(<StrictMode><ConvexProvider client={convex}><App /></ConvexProvider></StrictMode>);
