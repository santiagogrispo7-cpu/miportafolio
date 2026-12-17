import { useEffect } from 'react'
import { Compass, ExternalLink, Github, Grid2X2, Hand, Info, Instagram, Keyboard, LayoutGrid, Maximize2, Menu, MessageCircle, MousePointer2, Sparkles, UserRound, X } from 'lucide-react'
import { about, contact, githubProfile, plannedZones, projects, type Project } from '../data/projects'
import { usePortfolioStore, type MobileTab } from '../store/portfolio'

type PortfolioHudProps = {
  selectedProject: Project | null
  onSelectProject: (project: Project) => void
  onOpenPreview: (project: Project) => void
  onToggleFullscreen: () => void
  webglAvailable: boolean
  onRetryWorld: () => void
}

export default function PortfolioHud({ selectedProject, onSelectProject, onOpenPreview, onToggleFullscreen, webglAvailable, onRetryWorld }: PortfolioHudProps) {
  const viewMode = usePortfolioStore((state) => state.viewMode)
  const activeZone = usePortfolioStore((state) => state.activeZone)
  const mobileTab = usePortfolioStore((state) => state.mobileTab)
  const setActiveZone = usePortfolioStore((state) => state.setActiveZone)
  const setViewMode = usePortfolioStore((state) => state.setViewMode)
  const setSelectedProject = usePortfolioStore((state) => state.setSelectedProject)
  const setMobileTab = usePortfolioStore((state) => state.setMobileTab)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { setSelectedProject(null); setMobileTab('explorar'); setActiveZone('welcome') } }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setActiveZone, setMobileTab, setSelectedProject])

  const goTo = (zone: string) => { setActiveZone(zone); setSelectedProject(null); setMobileTab(zone === 'welcome' ? 'inicio' : 'explorar') }
  const selectFromMenu = (project: Project) => { onSelectProject(project); setActiveZone('welcome'); setMobileTab('explorar') }
  const closeInfoSheet = () => { setMobileTab('explorar'); setActiveZone('welcome') }
  const handleMobileTab = (tab: MobileTab) => {
    setMobileTab(tab)
    setSelectedProject(null)
    if (tab === 'sobre-mi') setActiveZone('about')
    else if (tab === 'contacto') setActiveZone('contact')
    else setActiveZone('welcome')
  }
  const infoSheet: 'about' | 'contact' | null = activeZone === 'about' || activeZone === 'contact' ? activeZone : null

  return <div className="hud" aria-live="polite">
    <header className="topbar">
      <a className="brand" href="#inicio" onClick={() => goTo('welcome')}><span className="brand-mark">SG</span><span><strong>SANTIAGO GRISPO</strong><small>SOFTWARE Y SOLUCIONES DIGITALES</small></span></a>
      <div className="topbar-actions"><span className="status"><i /> Disponible para proyectos seleccionados</span><button className="icon-button" aria-label="Pantalla completa" onClick={onToggleFullscreen}><Maximize2 size={16} /></button><button className="menu-button" onClick={() => setViewMode(viewMode === 'world' ? 'traditional' : 'world')}><Menu size={17} /> <span>{viewMode === 'world' ? 'Vista 2D' : 'Volver al mundo'}</span></button></div>
    </header>

    <section className="intro-panel" id="inicio">
      <p className="kicker"><Sparkles size={13} /> Portfolio interactivo / Argentina</p>
      <h1>Santiago<br /><em>Grispo.</em></h1>
      <p className="intro-role">Desarrollador de software</p>
      <p className="intro-copy">Transformo ideas en soluciones digitales.<br />Explorá mis proyectos y conocé lo que puedo desarrollar para tu negocio.</p>
      <div className="intro-hint">
        <span className="hint-desktop"><Keyboard size={15} aria-hidden="true" /><kbd>←</kbd><kbd>→</kbd> orbitar <i>·</i> <kbd>↑</kbd><kbd>↓</kbd> zoom <i>·</i> tocá un edificio</span>
        <span className="hint-touch"><Hand size={15} aria-hidden="true" /> Arrastrá para orbitar <i>·</i> Pellizcá para zoom <i>·</i> tocá un edificio</span>
      </div>
    </section>

    <nav className="zone-nav" aria-label="Zonas del mapa"><div className="nav-label"><Compass size={13} /> Recorrido</div><button className={activeZone === 'welcome' ? 'active' : ''} onClick={() => goTo('welcome')}><span className="nav-number">00</span> Inicio</button>{projects.map((project, index) => <button key={project.id} className={selectedProject?.id === project.id ? 'active' : ''} onClick={() => selectFromMenu(project)}><span className="nav-number">0{index + 1}</span> {project.shortName}</button>)}<button className={activeZone === 'about' ? 'active' : ''} onClick={() => goTo('about')}><span className="nav-number">05</span> Sobre mí</button><button className={activeZone === 'contact' ? 'active' : ''} onClick={() => goTo('contact')}><span className="nav-number">06</span> Contacto</button></nav>

    <div className="minimap" aria-label="Minimapa"><div className="mini-label">MAPA EN VIVO <span>●</span></div><div className="mini-orbit"><span className="mini-core">SG</span><span className="mini-dot mini-muni">T</span><span className="mini-dot mini-jc">JC</span><span className="mini-dot mini-pasajes">P</span><span className="mini-dot mini-rulito">R</span></div></div>

    {selectedProject && <ProjectPanel project={selectedProject} onClose={() => setSelectedProject(null)} onOpenPreview={onOpenPreview} />}
    {mobileTab === 'proyectos' && <ProjectDirectory onSelect={selectFromMenu} onClose={() => setMobileTab('explorar')} />}
    {infoSheet && <InfoSheet type={infoSheet} onClose={closeInfoSheet} />}
    {!webglAvailable && <FallbackNotice onRetryWorld={onRetryWorld} />}
    <MobileNav active={mobileTab} onChange={handleMobileTab} />
    <footer className="footer-bar"><span><span className="footer-key">01</span> Construido con curiosidad</span><a href={githubProfile} target="_blank" rel="noreferrer"><Github size={14} /> Perfil de GitHub</a><span className="footer-coords">BUENOS AIRES / ARGENTINA</span></footer>
  </div>
}

function ProjectPanel({ project, onClose, onOpenPreview }: { project: Project; onClose: () => void; onOpenPreview: (project: Project) => void }) {
  return <section className="project-panel" aria-label={`Detalles de ${project.name}`}><div className="panel-topline"><span>PROYECTO / {project.id.toUpperCase()}</span><button className="close-button" onClick={onClose} aria-label="Volver al mapa"><X size={18} /></button></div><p className="kicker" style={{ color: project.accent }}>{project.category}</p><h2>{project.name}</h2><p>{project.description}</p>{project.highlights?.length ? <ul className="report-highlights">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul> : null}<div className="stack-list">{project.stack.length ? project.stack.map((item) => <span key={item}>{item}</span>) : <span>Tecnologías pendientes de verificar</span>}</div><div className={`verified-note ${project.status === 'confirmado' ? 'confirmed' : 'pending'}`}><Info size={14} /><span><strong>{project.statusLabel}</strong><br />{project.evidence}</span></div><div className="panel-actions"><button className="primary-link" onClick={() => onOpenPreview(project)}><LayoutGrid size={15} /> Explorar proyecto</button>{project.demo && <a className="secondary-link" href={project.demo} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Visitar página web</a>}</div></section>
}

function ProjectDirectory({ onSelect, onClose }: { onSelect: (project: Project) => void; onClose: () => void }) {
  return <section className="directory-sheet" aria-label="Todos los proyectos"><div className="sheet-heading"><div><p className="kicker">04 proyectos / acceso directo</p><h2>Elegí un edificio.</h2></div><button className="close-button" onClick={onClose} aria-label="Cerrar proyectos"><X size={20} /></button></div><div className="directory-list">{projects.map((project, index) => <button key={project.id} className="directory-item" onClick={() => onSelect(project)}><span className="directory-number">0{index + 1}</span><span><strong>{project.name}</strong><small>{project.category}</small></span><span className={`directory-status ${project.status}`}>{project.status === 'confirmado' ? 'Publicado' : 'Pendiente'}</span><ExternalLink size={16} /></button>)}</div></section>
}

function InfoSheet({ type, onClose }: { type: 'about' | 'contact'; onClose: () => void }) {
  const isAbout = type === 'about'
  return <section className="info-sheet" aria-label={isAbout ? 'Sobre Santiago' : 'Contacto'}>
    <button className="close-button" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
    <p className="kicker">{isAbout ? 'Sobre mí' : 'Contacto'}</p>
    <h2>{isAbout ? <>Ideas claras.<br /><em>Productos útiles.</em></> : <>¿Tenés una idea<br /><em>para construir?</em></>}</h2>
    {isAbout ? <>
      <p>{about.intro}</p>
      <div className="service-pills">{about.pills.map((pill) => <span key={pill}>{pill}</span>)}</div>
      <a className="secondary-link" style={{ marginTop: 16 }} href={githubProfile} target="_blank" rel="noreferrer"><Github size={15} /> Mi perfil de GitHub</a>
    </> : <>
      <p>Contame qué querés resolver. Escribime directo por WhatsApp y arrancamos con una primera versión concreta.</p>
      <div className="contact-channels">
        <a className="primary-link" href={contact.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Escribime por WhatsApp</a>
        <a className="secondary-link" href={contact.instagramUrl} target="_blank" rel="noreferrer"><Instagram size={15} /> @{contact.instagramHandle}</a>
      </div>
      <p className="contact-phone">WhatsApp <a href={contact.whatsappUrl} target="_blank" rel="noreferrer">{contact.whatsappDisplay}</a></p>
    </>}
  </section>
}

function MobileNav({ active, onChange }: { active: MobileTab; onChange: (tab: MobileTab) => void }) {
  const items: { id: MobileTab; label: string; icon: typeof Compass }[] = [{ id: 'inicio', label: 'Inicio', icon: Compass }, { id: 'explorar', label: 'Explorar', icon: MousePointer2 }, { id: 'proyectos', label: 'Proyectos', icon: Grid2X2 }, { id: 'sobre-mi', label: 'Sobre mí', icon: UserRound }, { id: 'contacto', label: 'Contacto', icon: Info }]
  return <nav className="mobile-nav" aria-label="Navegación principal móvil">{items.map(({ id, label, icon: Icon }) => <button key={id} className={active === id ? 'active' : ''} onClick={() => onChange(id)}><Icon size={18} strokeWidth={active === id ? 2.2 : 1.7} /><span>{label}</span></button>)}</nav>
}

function FallbackNotice({ onRetryWorld }: { onRetryWorld: () => void }) {
  return <section className="fallback-card" role="status"><LayoutGrid size={21} /><div><strong>Modo 2D activo</strong><p>Tu navegador no expuso un contexto WebGL estable. El mapa sigue disponible.</p></div><button onClick={onRetryWorld}>Reintentar 3D</button></section>
}
