import { useEffect, useRef, useState } from 'react'
import PixelLogo from './PixelLogo'

const links = ['About', 'Projects', 'Skills', 'Experience', 'Contact']

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('about')
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id)
      }
    }, { rootMargin: '-15% 0px -60% 0px' })
    document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <header className="site-header" onKeyDown={event => {
      if (menuOpen && event.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }}>
      <div className="container header-inner">
        <a href="#about" className="wordmark" aria-label="Toma Danelia, home" onClick={() => setMenuOpen(false)}>
          <PixelLogo />
          <span className="wordmark-label" aria-hidden="true">Toma Danelia<small>Full-stack developer</small></span>
        </a>
        <button ref={menuButton} className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Close' : 'Menu'}</button>
        <nav id="main-navigation" aria-label="Main navigation" className={menuOpen ? 'navigation is-open' : 'navigation'}>
          {links.map(label => (
            <a key={label} href={`#${label.toLowerCase()}`} aria-current={active === label.toLowerCase() ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  )
}
