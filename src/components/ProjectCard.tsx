import { useId } from 'react'
import type { Project } from '../data/portfolio'
import mediaBoxArt from '../assets/projects/mediabox-study.png'
import flatmateArt from '../assets/projects/flatmate-lifestyle.png'

function ProjectArtwork({ project }: { project: Project }) {
  if (project.title === 'Driftless') {
    return (
      <div className="work-art work-art-code" aria-hidden="true">
        <div className="work-code-window">
          <div className="work-code-bar"><span>TS</span>client.ts</div>
          <div className="work-code-body">
            <div><b>type</b> Product = {'{'}</div>
            <div>{'  '}id: <em>number</em></div>
            <div>{'  '}name: <em>string</em></div>
            <div>{'}'}</div>
            <div className="work-code-end"><i>GET</i> /api/products</div>
          </div>
        </div>
      </div>
    )
  }

  const isMedia = project.title === 'MediaBox'
  return (
    <div className={`work-art ${isMedia ? 'work-art-media' : 'work-art-flatmate'}`}>
      <img src={isMedia ? mediaBoxArt : flatmateArt} alt="" loading="lazy" width="1000" height="571" />
    </div>
  )
}

export default function ProjectCard({ project }: { project: Project }) {
  const titleId = useId()
  return (
    <article className="work-case" aria-labelledby={titleId} data-reveal>
      <a className="work-preview" href={project.link} target="_blank" rel="noreferrer"
        aria-label={`Visit ${project.title} (opens in a new tab)`}>
        <ProjectArtwork project={project} />
        <span className="work-external" aria-hidden="true">↗</span>
      </a>
      <div className="work-caption">
        <div className="work-meta"><span>{project.category}</span><span>{project.period}</span></div>
        <h3 id={titleId}>{project.title}</h3>
        <p className="work-subtitle">{project.subtitle}</p>
        <ul className="work-stack" aria-label="Technology highlights">
          {project.stack.slice(0, 3).map(tech => <li key={tech}>{tech}</li>)}
        </ul>
        <details className="work-details">
          <summary>Project notes <span className="work-plus" aria-hidden="true" /></summary>
          <div>
            <p>{project.description}</p>
            <ul>{project.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
            <p><strong>Stack</strong> {project.stack.join(' · ')}</p>
          </div>
        </details>
      </div>
    </article>
  )
}
