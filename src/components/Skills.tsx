import { skills } from '../data/portfolio'
import SectionHeading from './SectionHeading'

export default function Skills() {
  return (
    <section id="skills" className="section skills-section">
      <div className="container skills-layout">
        <SectionHeading label="My toolkit" title="Built with purpose." description="The languages and tools I use to take an idea from the database to the browser." />
        <div className="skills-grid">
          {skills.map(group => (
            <div className="skill-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>{group.items.map(skill => <li key={skill}>{skill}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
