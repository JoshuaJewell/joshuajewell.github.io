import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { NotePage } from "./pages/Note";
import { slugFromPath } from "./utils/routing";
import "./index.css";

const slug = slugFromPath("/notes/");

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <NotePage slug={slug} />
  </StrictMode>
);
