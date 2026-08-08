import { projects } from "../data/projects";
import readmes from "../data/readmes.json";
import { ExternalLink } from "../components/SiteFooter";
import { ProjectMeta } from "../components/ProjectMeta";
import { RecordDetail, RecordNotFound } from "../components/RecordDetail";
import type { ContentMap } from "../utils/content";

export function ProjectPage({ slug }: { slug: string }) {
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    return <RecordNotFound backHref="/#projects" message="No project matches that address." />;
  }

  const readme = (readmes as ContentMap)[slug];

  return (
    <RecordDetail
      backHref="/#projects"
      title={project.title}
      meta={<ProjectMeta project={project} />}
      summary={project.summary}
      extra={
        project.repo && (
          <p>
            <ExternalLink href={`https://github.com/${project.repo}`}>View on GitHub</ExternalLink>
          </p>
        )
      }
      bodyHtml={readme?.html}
      emptyBodyMessage="Documentation for this project isn't available yet."
    />
  );
}
