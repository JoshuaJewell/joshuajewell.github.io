import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { ProjectPage } from "./pages/Project";
import { slugFromPath } from "./utils/routing";
import "./index.css";

const slug = slugFromPath("/proj/");

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <ProjectPage slug={slug} />
  </StrictMode>
);