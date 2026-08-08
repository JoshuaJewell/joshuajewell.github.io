import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { NowPage } from "./pages/Now";
import "./index.css";

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <NowPage />
  </StrictMode>
);
