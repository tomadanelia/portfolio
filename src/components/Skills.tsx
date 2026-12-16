import { useState, type CSSProperties } from 'react'
import { skills } from '../data/portfolio'
import SectionHeading from './SectionHeading'
import './skills.css'

const formats = ['Wide', 'Compact'] as const

function LayoutStudy() {
  const [format, setFormat] = useState<(typeof formats)[number]>('Wide')

  return (
    <div className="layout-study" data-reveal>
      <div className="layout-study-bar">
        <h3>Layout study</h3>
        <div className="layout-study-controls" role="group" aria-label="Preview width">
          {formats.map(option => (
            <button key={option} type="button" aria-pressed={format === option}
              aria-controls="study-viewport" onClick={() => setFormat(option)}>
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="layout-study-stage">
        <div className="layout-study-viewport" id="study-viewport" data-format={format}>
          <div className="layout-study-poster" role="img" aria-label="Form Study, a typographic poster with a folded ribbon of elliptical rings">
            <b className="study-poster-title" aria-hidden="true">Form<br />Study<span>.</span></b>
            <div className="study-poster-art" aria-hidden="true">
              {Array.from({ length: 25 }, (_, index) => (
                <i key={index} style={{ '--ring': index } as CSSProperties} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="layout-study-caption">CSS Grid <span aria-hidden="true">/</span> Container queries</p>
    </div>
  )
}

export default function Skills() {
  return (
    <section id="skills" className="section toolkit-section pixel-spotlight" onPointerMove={event => {
      const box = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.setProperty('--mx', `${event.clientX - box.left}px`)
      event.currentTarget.style.setProperty('--my', `${event.clientY - box.top}px`)
    }}>
      <div className="container">
        <div data-reveal>
          <SectionHeading label="Skills" title="Design & development." />
        </div>
        <div className="toolkit-layout">
          <div className="toolkit-groups" data-reveal>
            {skills.map((group, index) => (
              <details key={group.title} className="toolkit-group" open={index === 0}>
                <summary>{group.title}<span className="toolkit-toggle" aria-hidden="true" /></summary>
                <ul>{group.items.map(skill => <li key={skill}>{skill}</li>)}</ul>
              </details>
            ))}
          </div>
          <LayoutStudy />
        </div>
      </div>
    </section>
  )
}
