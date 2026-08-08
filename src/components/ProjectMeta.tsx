import { LICENSES, type Project } from "../data/projects";
import { ExternalLink } from "./SiteFooter";

// Returns the meta fields alone (no wrapping element): the caller supplies
// its own record-meta container, since it's placed differently on the
// homepage list (App.tsx) versus a standalone project page (RecordDetail).
export function ProjectMeta({ project }: { project: Project }) {
  return (
    <>
      <span className="record-code">{project.code}</span>
      {project.year && <span>{project.year}</span>}
      <span>{project.type}</span>
      {project.org && <span>{project.org}</span>}
      {project.license && (
        <ExternalLink href={LICENSES[project.license].href}>
          {LICENSES[project.license].label}
        </ExternalLink>
      )}
    </>
  );
}
