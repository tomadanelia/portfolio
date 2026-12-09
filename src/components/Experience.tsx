import { education, experience } from '../data/portfolio'
import SectionHeading from './SectionHeading'

export default function Experience() {
  return (
    <section id="experience" className="section container experience-section">
      <SectionHeading label="The background" title="Learning by building." />
      <div className="experience-layout">
        <div className="experience-list">
          {experience.map(role => (
            <article className="experience-item" key={role.company}>
              <p className="experience-period">{role.period}</p>
              <div><h3>{role.title}</h3><p className="experience-company">{role.company}</p><ul>{role.details.map(detail => <li key={detail}>{detail}</li>)}</ul></div>
            </article>
          ))}
        </div>
        <aside className="education-card" aria-label="Education and languages">
          <p className="eyebrow">Education</p>
          <h3>{education.degree}</h3>
          <p>{education.university}</p>
          <p className="education-period">{education.period}</p>
          <div className="languages"><h4>Languages</h4>{education.languages.map(language => <p key={language.name}><span>{language.name}</span><span>{language.level}</span></p>)}</div>
        </aside>
      </div>
    </section>
  )
}
