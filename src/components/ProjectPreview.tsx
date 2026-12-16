import { useEffect, useState } from 'react'
import { ArrowLeft, ExternalLink, Github, Info, X } from 'lucide-react'
import type { Project } from '../data/projects'

export default function ProjectPreview({ project, onClose }: { project: Project; onClose: () => void }) {
  const [iframeReady, setIframeReady] = useState(false)
  useEffect(() => {
    document.body.classList.add('preview-lock')
    return () => document.body.classList.remove('preview-lock')
  }, [])
  return <div className="preview-overlay" role="dialog" aria-modal="true" aria-label={`Vista previa de ${project.name}`}>
    <header className="preview-header"><button className="preview-back" onClick={onClose}><ArrowLeft size={17} /> Volver al mapa</button><div className="preview-title"><span>VISTA DE PROYECTO</span><strong>{project.name}</strong></div><button className="close-button" onClick={onClose} aria-label="Cerrar vista previa"><X size={22} /></button></header>
    <main className="preview-body">
      <div className="preview-copy"><p className="kicker" style={{ color: project.accent }}>{project.category}</p><h1>{project.name}</h1><p>{project.description}</p>{project.highlights?.length ? <ul className="report-highlights">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul> : null}<div className={`preview-state ${project.status === 'confirmado' ? 'confirmed' : 'pending'}`}><Info size={15} /><span>{project.statusLabel}</span></div><div className="preview-actions"><a className="primary-link" href={project.github} target="_blank" rel="noreferrer"><Github size={15} /> Ver código en GitHub</a>{project.demo && <a className="secondary-link" href={project.demo} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Visitar página web</a>}</div></div>
      <section className={`preview-device ${project.previewMode === 'unavailable' ? 'is-unavailable' : ''}`} aria-label={`Demostración de ${project.name}`}>
        {project.previewMode === 'iframe' && project.demo ? <><div className="device-top"><span /><span /><span /><small>{new URL(project.demo).hostname}</small></div><div className="device-screen"><iframe title={`Página real de ${project.name}`} src={project.demo} loading="lazy" onLoad={() => setIframeReady(true)} /></div>{!iframeReady && <div className="iframe-loading">Cargando la página publicada…</div>}</> : <div className="preview-unavailable"><div className="unavailable-glyph">—</div><p className="kicker">Sin demo pública verificable</p><h2>Vista alternativa pendiente.</h2><p>No se capturan imágenes ni se ejecuta código local sin acceso verificable al repositorio. El enlace original queda disponible para consultar el estado real.</p><a className="secondary-link" href={project.github} target="_blank" rel="noreferrer"><Github size={14} /> Abrir repositorio</a></div>}
      </section>
    </main>
  </div>
}
