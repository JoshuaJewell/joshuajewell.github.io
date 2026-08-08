import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { NotFoundPage } from "./pages/NotFound";
import "./index.css";

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <NotFoundPage />
  </StrictMode>
);
