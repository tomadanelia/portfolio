import { education, experience } from '../data/portfolio'
import './experience.css'

export default function Experience() {
  return (
    <section id="experience" className="section career container" aria-labelledby="career-heading">
      <div className="section-heading career-heading" data-reveal>
        <h2 id="career-heading">Experience<span>.</span></h2>
      </div>
      <div className="career-layout">
        <ol className="career-history" aria-label="Work experience">
          {experience.map((role, index) => {
            const [company, context] = role.company.split(' · ')

            return (
              <li key={role.company} data-reveal>
                <details className="career-entry" open={index === 0}>
                  <summary>
                    <span className="career-date">{role.period}</span>
                    <span className="career-position">
                      <span className="career-company">{company}</span>
                      <span className="career-role">{role.title}</span>
                    </span>
                    <span className="career-toggle" aria-hidden="true" />
                  </summary>
                  <div className="career-body">
                    <p className="career-context">{context}</p>
                    {role.details.map(detail => <p key={detail}>{detail}</p>)}
                  </div>
                </details>
              </li>
            )
          })}
        </ol>

        <aside className="career-education" aria-labelledby="career-education-heading" data-reveal>
          <div className="career-diploma">
            <h3 id="career-education-heading" className="career-label">Education</h3>
            <div className="career-book" aria-hidden="true"><i /><i /></div>
            <p className="career-degree">{education.degree}</p>
            <p className="career-university">{education.university}</p>
            <p className="career-study-period">{education.period}</p>
          </div>
          <div className="career-languages">
            <h3 className="career-label">Languages</h3>
            <dl>
              {education.languages.map(language => (
                <div key={language.name}><dt>{language.name}</dt><dd>{language.level}</dd></div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </section>
  )
}
