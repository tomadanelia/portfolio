import { useState } from 'react'
import { projects } from '../data/portfolio'
import ProjectCard from './ProjectCard'
import SectionHeading from './SectionHeading'

const filters = ['All', 'Commercial', 'Startup', 'Developer tool'] as const

export default function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const visible = projects.filter(project => filter === 'All' || project.category === filter)

  return (
    <section id="projects" className="section container">
      <div className="projects-heading">
        <SectionHeading label="A few things I've built" title="Selected work." description="Three full-stack products. Designed, developed, and deployed end to end." />
        <div className="project-filters" role="group" aria-label="Filter projects">
          {filters.map(value => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>)}
        </div>
      </div>
      <p className="sr-only" role="status">Showing {visible.length} {filter.toLowerCase()} projects</p>
      <div className="projects-grid">{visible.map(project => <ProjectCard key={project.title} project={project} />)}</div>
    </section>
  )
}
