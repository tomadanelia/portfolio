import ProfileTerminal from './ProfileTerminal'
import { useReducedMotion } from '../hooks/useReducedMotion'

export default function Hero() {
  const reducedMotion = useReducedMotion()

  return (
    <section id="about" className={`hero container ${reducedMotion ? '' : 'intro-animated'}`}>
      <div className="hero-copy">
        <h1><span className="intro-step step-two">Toma</span><span className="surname intro-step step-three">Danelia.</span></h1>
        <p className="hero-lead"><span className="intro-step step-four">From the first request</span><span className="intro-step step-five">to the final interaction.</span></p>
        <p className="hero-description intro-step step-six">I build backends, real-time services, and the interfaces that bring them together. Working across React, TypeScript, Laravel, and Node.js.</p>
        <div className="hero-actions intro-step step-seven">
          <a className="button button-primary" href="#projects">Explore my work</a>
          <a className="button button-quiet" href="#contact">Get in touch</a>
        </div>
      </div>
      <div className="hero-aside"><ProfileTerminal /></div>
      <div className="hero-bottom"><span>Interfaces. APIs. Everything between.</span><a href="#projects">Scroll to explore</a></div>
    </section>
  )
}
