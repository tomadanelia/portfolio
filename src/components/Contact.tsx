import photo from '../assets/photo.jpg'
import { contact } from '../data/portfolio'
import PixelEdge from './PixelEdge'
import ScrambleText from './ScrambleText'
import './contact.css'

export default function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact-paper">
        <PixelEdge />
        <div className="container contact-sheet">
          <div className="contact-message" data-reveal>
            <p className="contact-label"><ScrambleText text="Contact" /></p>
            <h2 id="contact-title">Let’s talk.</h2>
            <p className="contact-intro">Have an interface to design or a product to build? Get in touch.</p>
            <a className="contact-mail" href={`mailto:${contact.email}`}>
              {contact.email}<span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="contact-airmail" aria-hidden="true">
            <div className="contact-flightpath" />
            <div className="contact-plane"><i /><i /><i /><i /></div>
          </div>
          <div className="contact-signature">
            <img src={photo} alt="" width="48" height="48" loading="lazy" />
            <span>Toma Danelia<small>Full-stack developer</small></span>
          </div>
          <nav className="contact-socials" aria-label="Social profiles">
            <a href={contact.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </div>
      <footer className="container contact-footer">
        <span>© {new Date().getFullYear()} Toma Danelia</span>
        <span>Built with React &amp; TypeScript</span>
        <a href="#about">Back to top <span aria-hidden="true">↑</span></a>
      </footer>
    </section>
  )
}
