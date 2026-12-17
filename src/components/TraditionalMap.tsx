import { ArrowUpRight, Code2, Github, Info, Instagram, Layers, MessageCircle, Sparkles } from 'lucide-react'
import { about, contact, githubProfile, projects, services, type Project } from '../data/projects'

export default function TraditionalMap({ onSelectProject, onBack }: { onSelectProject: (project: Project) => void; onBack: () => void }) {
  const publishedCount = projects.filter((project) => project.status === 'confirmado').length
  return (
    <main className="traditional-view">
      <header className="traditional-nav">
        <a className="traditional-brand" href="#inicio">
          <span className="brand-mark">SG</span>
          <span><strong>SANTIAGO GRISPO</strong><small>SOFTWARE Y SOLUCIONES DIGITALES</small></span>
        </a>
        <nav className="traditional-links" aria-label="Secciones del portfolio">
          <a href="#proyectos">Proyectos</a>
          <a href="#sobre-mi">Sobre mí</a>
          <a href="#servicios">Servicios</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <button className="traditional-back" onClick={onBack}>← Volver al 3D</button>
      </header>

      <section className="traditional-hero" id="inicio">
        <div>
          <p className="kicker"><Sparkles size={13} /> Portfolio interactivo / Argentina</p>
          <h1>Una ruta clara<br /><em>por proyectos reales.</em></h1>
          <p className="traditional-lead">Soy Santiago Grispo, Técnico en Programación. Esta es la versión 2D de mi portfolio: la misma información del mapa 3D, ordenada para leer de corrido.</p>
          <div className="traditional-hero-actions">
            <a className="primary-link" href="#proyectos">Ver los {projects.length} proyectos <ArrowUpRight size={15} /></a>
            <a className="secondary-link" href={contact.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> Hablemos</a>
          </div>
        </div>
        <aside className="traditional-facts" aria-label="Resumen del portfolio">
          <div><span>{String(projects.length).padStart(2, '0')}</span><small>Proyectos reales</small></div>
          <div><span>{String(publishedCount).padStart(2, '0')}</span><small>Publicados o en funcionamiento</small></div>
          <div><span>18</span><small>Años</small></div>
          <p>Disponible para proyectos seleccionados</p>
        </aside>
      </section>

      <section className="traditional-section" id="proyectos">
        <div className="traditional-section-heading">
          <div>
            <p className="kicker">01 / Proyectos</p>
            <h2>Qué construí<br /><em>y en qué estado está.</em></h2>
          </div>
          <p>La misma ficha que ves en el mapa 3D: descripción, tecnologías, estado verificado y acceso a la página publicada cuando existe.</p>
        </div>
        <div className="traditional-projects">
          {projects.map((project, index) => (
            <article key={project.id} className={`traditional-project status-${project.status}`}>
              <div className="traditional-project-top">
                <span className="card-index">0{index + 1} / {project.category.toUpperCase()}</span>
                <span className={`traditional-status ${project.status}`}>{project.status === 'confirmado' ? 'Publicado' : 'En desarrollo'}</span>
              </div>
              <div className="traditional-project-body">
                <div className="traditional-project-main">
                  <h3>{project.name}</h3>
                  <p className="traditional-description">{project.description}</p>
                  {project.highlights?.length ? <ul className="report-highlights">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul> : null}
                  {project.previewNote ? <p className="traditional-note"><Info size={13} /> {project.previewNote}</p> : null}
                </div>
                <aside className="traditional-project-side">
                  <div className="card-meta">{project.stack.length ? project.stack.map((tag) => <span key={tag}>{tag}</span>) : <span>Tecnologías pendientes de verificar</span>}</div>
                  <div className={`verified-note ${project.status === 'confirmado' ? 'confirmed' : 'pending'}`}><Info size={14} /><span><strong>{project.statusLabel}</strong><br />{project.evidence}</span></div>
                  <div className="panel-actions">
                    <button className="primary-link" onClick={() => onSelectProject(project)}>Explorar proyecto <ArrowUpRight size={15} /></button>
                    {project.demo && <a className="secondary-link" href={project.demo} target="_blank" rel="noreferrer">Visitar página web <ArrowUpRight size={14} /></a>}
                  </div>
                </aside>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="traditional-section traditional-about" id="sobre-mi">
        <div className="traditional-about-title">
          <p className="kicker">02 / Sobre mí</p>
          <h2>Ideas claras.<br /><em>Productos útiles.</em></h2>
        </div>
        <div className="traditional-about-copy">
          <p>{about.intro}</p>
          <div className="service-pills">{about.pills.map((pill) => <span key={pill}>{pill}</span>)}</div>
          <a className="secondary-link" href={githubProfile} target="_blank" rel="noreferrer"><Github size={15} /> Mi perfil de GitHub</a>
        </div>
      </section>

      <section className="traditional-section" id="servicios">
        <div className="traditional-section-heading">
          <div>
            <p className="kicker">03 / Servicios</p>
            <h2>Ideas listas<br /><em>para tomar forma.</em></h2>
          </div>
          <p>Tres formas de trabajo para convertir un problema concreto en una solución digital.</p>
        </div>
        <div className="traditional-services">
          {services.map((service, index) => (
            <article key={service.title} className="traditional-service">
              <span className="traditional-service-icon">{index === 0 ? <Code2 size={18} /> : index === 1 ? <Layers size={18} /> : <Sparkles size={18} />}</span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="traditional-contact" id="contacto">
        <div>
          <p className="kicker">04 / Contacto</p>
          <h2>¿Tenés algo<br /><em>para construir?</em></h2>
          <p>Contame qué querés resolver. Escribime directo y arrancamos con una primera versión concreta.</p>
          <span className="contact-phone">WhatsApp <a href={contact.whatsappUrl} target="_blank" rel="noreferrer">{contact.whatsappDisplay}</a></span>
        </div>
        <div className="traditional-contact-actions">
          <a className="primary-link" href={contact.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Escribime por WhatsApp</a>
          <a className="secondary-link" href={contact.instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> @{contact.instagramHandle}</a>
        </div>
      </section>

      <footer className="traditional-footer">
        <span className="traditional-footer-brand"><span className="brand-mark">SG</span> Santiago Grispo · Desarrollador de software</span>
        <span>Baradero, Buenos Aires / Argentina</span>
        <a href={githubProfile} target="_blank" rel="noreferrer"><Github size={14} /> GitHub</a>
        <button onClick={onBack}>← Volver al 3D</button>
      </footer>
    </main>
  )
}
