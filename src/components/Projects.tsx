import { useState } from 'react'
import { projects } from '../data/portfolio'
import ProjectCard from './ProjectCard'
import SectionHeading from './SectionHeading'
import './projects.css'

const filters = ['All', 'Commercial', 'Startup', 'Developer tool'] as const

export default function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const visible = projects.filter(project => filter === 'All' || project.category === filter)

  return (
    <section id="projects" className="section container work-gallery" aria-label="Projects">
      <div className="work-gallery-heading">
        <SectionHeading label="Projects" title="Selected work." />
        <div className="work-filters" role="group" aria-label="Filter projects">
          {filters.map(value => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {value === 'All' ? 'All work' : value}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        {filter === 'All' ? 'All work' : filter} — {visible.length} {visible.length === 1 ? 'project' : 'projects'}.
      </p>
      <div className="work-grid">
        {visible.map(project => <ProjectCard key={project.title} project={project} />)}
      </div>
    </section>
  )
}
