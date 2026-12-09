import { useId } from 'react'
import type { Project } from '../data/portfolio'

export default function ProjectCard({ project }: { project: Project }) {
  const titleId = useId()

  return (
    <article className="project-card" aria-labelledby={titleId}>
      <div className="project-meta"><span>{project.category}</span><span>{project.period}</span></div>
      <h3 id={titleId}>{project.title}</h3>
      <p className="project-subtitle">{project.subtitle}</p>
      <p className="project-description">{project.description}</p>
      <ul className="tech-list" aria-label="Technologies">{project.stack.map(tech => <li key={tech}>{tech}</li>)}</ul>
      <div className="project-actions">
        <details className="project-details">
          <summary>What I built <span aria-hidden="true" className="details-symbol" /></summary>
          <ul>{project.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
        </details>
        {project.link && <a className="project-link" href={project.link} target="_blank" rel="noreferrer">Visit project<span className="sr-only">: {project.title} (opens in a new tab)</span></a>}
      </div>
    </article>
  )
}
