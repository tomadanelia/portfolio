import ProfileTerminal from './ProfileTerminal'
import PuzzleCubeTurns from './PuzzleCubeTurns'
import PixelField from './PixelField'
import StormName from './StormName'
import { useReducedMotion } from '../hooks/useReducedMotion'

export default function Hero() {
  const reducedMotion = useReducedMotion()

  return (
    <section id="about" className={`hero container ${reducedMotion ? '' : 'intro-animated'}`}>
      <PixelField />
      <div className="hero-profile">
        <div className="hero-name-wrap">
          <h1 className="hero-name" data-pixel-clear="text"><span className="intro-step step-two">Toma</span><span className="surname intro-step step-three">Danelia.</span></h1>
          <StormName />
        </div>
        <div className="hero-aside" data-pixel-clear><ProfileTerminal /></div>
      </div>
      <div className="hero-showcase">
        <div className="cube-stage" data-pixel-clear>
          <PuzzleCubeTurns />
        </div>
        <div className="hero-copy" data-pixel-clear="text">
          <p className="hero-lead"><span className="intro-step step-four">From the first request</span><span className="intro-step step-five">to the final interaction.</span></p>
          <p className="hero-description intro-step step-six">I build backends, real-time services, and interfaces. Working across React, TypeScript, Laravel, and Node.js.</p>
          <div className="hero-actions intro-step step-seven">
            <a className="button button-primary" href="#projects">Explore my work</a>
            <a className="button button-quiet" href="#contact">Get in touch</a>
          </div>
        </div>
      </div>
      <div className="hero-bottom"><span data-pixel-clear="text">Interfaces. APIs. Everything between.</span><a href="#projects" data-pixel-clear="text">Scroll to explore</a></div>
    </section>
  )
}
