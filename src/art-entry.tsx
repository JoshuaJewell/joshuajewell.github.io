import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { ArtPage } from "./pages/Art";
import { slugFromPath } from "./utils/routing";
import "./index.css";

const cell = slugFromPath("/art/") || undefined;

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <ArtPage cell={cell} />
  </StrictMode>
);
