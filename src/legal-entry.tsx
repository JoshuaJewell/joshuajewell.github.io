import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { LegalPage } from "./pages/Legal";
import { slugFromPath } from "./utils/routing";
import "./index.css";

const slug = slugFromPath("/");

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <LegalPage slug={slug} />
  </StrictMode>
);
