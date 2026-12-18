import { lazy, Suspense, useEffect, useState } from 'react'
import { projects, type Project } from './data/projects'
import { getVerifiedProjects } from './lib/github'
import { usePortfolioStore } from './store/portfolio'
import PortfolioHud from './components/PortfolioHud'
import TraditionalMap from './components/TraditionalMap'
import ProjectPreview from './components/ProjectPreview'

const WorldCanvas = lazy(() => import('./components/WorldCanvas'))

export default function App() {
  const [webglAvailable, setWebglAvailable] = useState(true)
  const viewMode = usePortfolioStore((state) => state.viewMode)
  const selectedProjectId = usePortfolioStore((state) => state.selectedProjectId)
  const setSelectedProject = usePortfolioStore((state) => state.setSelectedProject)
  const setViewMode = usePortfolioStore((state) => state.setViewMode)
  const previewOpen = usePortfolioStore((state) => state.previewOpen)
  const setPreviewOpen = usePortfolioStore((state) => state.setPreviewOpen)
  const setActiveZone = usePortfolioStore((state) => state.setActiveZone)
  const setManualControl = usePortfolioStore((state) => state.setManualControl)
  const setMobileTab = usePortfolioStore((state) => state.setMobileTab)
  const verifiedProjects = getVerifiedProjects(projects)
  const selectedProject = verifiedProjects.find((project) => project.id === selectedProjectId) ?? null

  useEffect(() => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl')
    setWebglAvailable(Boolean(context))
  }, [])

  const selectProject = (project: Project) => {
    setManualControl(false)
    setSelectedProject(project.id)
    setActiveZone('welcome')
    setMobileTab('explorar')
    setViewMode('world')
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.()
    else document.exitFullscreen?.()
  }

  return (
    <div className={`app-shell ${viewMode === 'traditional' ? 'traditional-shell' : ''}`}>
      {viewMode === 'world' && webglAvailable && <div className={`world-layer ${previewOpen ? 'world-paused' : ''}`}><Suspense fallback={<div className="world-loading" role="status">Cargando el mundo…</div>}><WorldCanvas onProjectSelect={selectProject} onWebglError={() => setWebglAvailable(false)} /></Suspense></div>}
      {viewMode === 'world' && !webglAvailable && <TraditionalMap onSelectProject={selectProject} onBack={() => setWebglAvailable(true)} />}
      {viewMode === 'traditional' && <TraditionalMap onSelectProject={selectProject} onBack={() => setViewMode('world')} />}
      {viewMode === 'world' && <PortfolioHud selectedProject={selectedProject} onSelectProject={selectProject} onOpenPreview={() => setPreviewOpen(true)} onToggleFullscreen={toggleFullscreen} webglAvailable={webglAvailable} onRetryWorld={() => setWebglAvailable(true)} />}
      {previewOpen && selectedProject && <ProjectPreview project={selectedProject} onClose={() => setPreviewOpen(false)} />}
    </div>
  )
}
