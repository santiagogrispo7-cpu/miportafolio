import { create } from 'zustand'

export type ViewMode = 'world' | 'traditional'
export type MobileTab = 'inicio' | 'explorar' | 'proyectos' | 'sobre-mi' | 'contacto'

type PortfolioState = {
  selectedProjectId: string | null
  activeZone: string
  viewMode: ViewMode
  reducedMotion: boolean
  manualControl: boolean
  mobileTab: MobileTab
  previewOpen: boolean
  setSelectedProject: (id: string | null) => void
  setActiveZone: (zone: string) => void
  setViewMode: (mode: ViewMode) => void
  setReducedMotion: (value: boolean) => void
  setManualControl: (value: boolean) => void
  setMobileTab: (tab: MobileTab) => void
  setPreviewOpen: (value: boolean) => void
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  selectedProjectId: null,
  activeZone: 'welcome',
  viewMode: 'world',
  reducedMotion: false,
  manualControl: false,
  mobileTab: 'inicio',
  previewOpen: false,
  setSelectedProject: (selectedProjectId) => set({ selectedProjectId }),
  setActiveZone: (activeZone) => set({ activeZone }),
  setViewMode: (viewMode) => set({ viewMode }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setManualControl: (manualControl) => set({ manualControl }),
  setMobileTab: (mobileTab) => set({ mobileTab }),
  setPreviewOpen: (previewOpen) => set({ previewOpen }),
}))
