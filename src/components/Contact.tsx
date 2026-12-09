import photo from '../assets/photo.jpg'
import { contact } from '../data/portfolio'

export default function Contact() {
  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="contact-layout">
          <div><p className="eyebrow">Have something in mind?</p><h2>Let's build<br />something useful.</h2><a className="contact-email" href={`mailto:${contact.email}`}>{contact.email}</a></div>
          <div className="contact-profile"><img src={photo} alt="Toma Danelia" width="88" height="88" loading="lazy" /><p>I'm open to backend, full-stack,<br />and API engineering opportunities.</p><div className="social-links"><a href={contact.github} target="_blank" rel="noreferrer">GitHub</a><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div></div>
        </div>
        <footer className="site-footer"><span>© {new Date().getFullYear()} Toma Danelia</span><span>Made with React & TypeScript</span><a href="#about">Back to top</a></footer>
      </div>
    </section>
  )
}
