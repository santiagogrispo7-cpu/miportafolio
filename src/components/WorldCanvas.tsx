import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, PerformanceMonitor, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { plannedZones, projects, type BuildingType, type Project } from '../data/projects'
import { usePortfolioStore } from '../store/portfolio'

type WorldCanvasProps = {
  onProjectSelect: (project: Project) => void
  onWebglError: () => void
}

type OrbitControlsLike = { target: THREE.Vector3; update: () => void; enabled: boolean }

function Ground() {
  const streets = useMemo(() => Array.from({ length: 7 }, (_, index) => index - 3), [])
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.08, 0]} receiveShadow>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color="#0b1918" roughness={0.95} />
      </mesh>
      {streets.map((offset) => (
        <group key={offset}>
          <mesh rotation-x={-Math.PI / 2} position={[offset * 1.65, -0.03, 0]}>
            <planeGeometry args={[0.18, 13]} />
            <meshBasicMaterial color="#27413c" transparent opacity={0.7} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, -0.03, offset * 1.65]}>
            <planeGeometry args={[13, 0.18]} />
            <meshBasicMaterial color="#27413c" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}>
        <ringGeometry args={[5.75, 5.78, 96]} />
        <meshBasicMaterial color="#50766a" transparent opacity={0.38} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, 0]}>
        <ringGeometry args={[8.25, 8.29, 96]} />
        <meshBasicMaterial color="#d7ff5f" transparent opacity={0.16} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[1.25, 1.3, 0.12, 48]} />
        <meshStandardMaterial color="#1d3934" roughness={0.8} />
      </mesh>
    </>
  )
}

function Avatar() {
  const group = useRef<THREE.Group>(null)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  useFrame((state) => {
    if (!group.current || reducedMotion) return
    group.current.position.y = 0.28 + Math.sin(state.clock.elapsedTime * 1.8) * 0.035
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.1
  })
  return (
    <group ref={group} position={[0, 0.28, 0]}>
      <mesh castShadow position={[0, 0.58, 0]}>
        <capsuleGeometry args={[0.2, 0.4, 7, 12]} />
        <meshStandardMaterial color="#d7ff5f" emissive="#516421" emissiveIntensity={0.45} roughness={0.38} />
      </mesh>
      <mesh castShadow position={[0, 1.02, 0]}>
        <icosahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#efffe1" emissive="#7a9550" emissiveIntensity={0.25} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.23, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.34, 0.023, 8, 28]} />
        <meshBasicMaterial color="#d7ff5f" transparent opacity={0.65} />
      </mesh>
    </group>
  )
}

function BuildingBody({ type, accent }: { type: BuildingType; accent: string }) {
  if (type === 'barberia') {
    return <>
      <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[1.35, 1.7, 1.05]} /><meshStandardMaterial color="#263a3b" roughness={0.42} metalness={0.2} /></mesh>
      <mesh position={[0, 1.88, 0]} castShadow><cylinderGeometry args={[0.78, 0.78, 0.18, 32]} /><meshStandardMaterial color="#172528" roughness={0.4} /></mesh>
      <mesh position={[0.54, 1.1, 0.54]} rotation-y={Math.PI / 4}><cylinderGeometry args={[0.17, 0.17, 0.76, 16]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.23} /></mesh>
    </>
  }
  if (type === 'transporte') {
    return <>
      <mesh position={[0, 0.65, 0]} castShadow><boxGeometry args={[1.65, 1.18, 1.22]} /><meshStandardMaterial color="#223d3a" roughness={0.54} /></mesh>
      <mesh position={[0, 1.58, 0]} castShadow><boxGeometry args={[1.2, 0.65, 0.85]} /><meshStandardMaterial color="#355d54" roughness={0.48} /></mesh>
      <mesh position={[0, 2.02, 0]}><boxGeometry args={[0.95, 0.06, 0.6]} /><meshBasicMaterial color={accent} /></mesh>
    </>
  }
  if (type === 'comercial') {
    return <>
      <mesh position={[0, 0.72, 0]} castShadow><boxGeometry args={[1.55, 1.32, 1.35]} /><meshStandardMaterial color="#3a302b" roughness={0.68} /></mesh>
      <mesh position={[0, 1.55, 0]} castShadow><coneGeometry args={[1.2, 0.75, 4]} /><meshStandardMaterial color="#8f6246" roughness={0.75} /></mesh>
      <mesh position={[0, 2.02, 0]}><torusGeometry args={[0.42, 0.04, 8, 24]} /><meshBasicMaterial color={accent} transparent opacity={0.75} /></mesh>
    </>
  }
  return <>
    <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[1.65, 1.7, 1.25]} /><meshStandardMaterial color="#1f3b3a" roughness={0.5} metalness={0.18} /></mesh>
    <mesh position={[0, 1.92, 0]} castShadow><boxGeometry args={[1.2, 0.42, 0.9]} /><meshStandardMaterial color="#335f5d" roughness={0.38} /></mesh>
    <mesh position={[0, 2.2, 0]}><torusGeometry args={[0.36, 0.045, 8, 24]} /><meshBasicMaterial color={accent} /></mesh>
  </>
}

function useLogoTexture(url: string) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null)
  const [aspect, setAspect] = useState(1)
  useEffect(() => {
    let alive = true
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')
    loader.load(url, (tex) => {
      if (!alive) return
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 4
      tex.needsUpdate = true
      const image = tex.image as { width?: number; height?: number }
      if (image?.width && image?.height) setAspect(image.width / image.height)
      setTexture(tex)
    }, undefined, () => {})
    return () => { alive = false }
  }, [url])
  return { texture, aspect }
}

function LogoBadge({ url, accent, float = false }: { url: string; accent: string; float?: boolean }) {
  const { texture, aspect } = useLogoTexture(url)
  const ref = useRef<THREE.Group>(null)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  const baseY = float ? 0.98 : 1.30
  const maxSize = float ? 1.35 : 0.92
  useFrame((state) => {
    if (!ref.current || !texture) return
    if (!reducedMotion) ref.current.rotation.y = state.clock.elapsedTime * 0.8
    ref.current.position.y = baseY + Math.sin(state.clock.elapsedTime * 1.4) * (float ? 0.06 : 0.05)
  })
  if (!texture) return null
  const width = float ? 1.35 : 0.92
  const height = Math.min(maxSize, Math.max(0.24, width / aspect))
  return (
    <group ref={ref} position={float ? [0, 0.98, 0] : [0, 1.3, 0.98]}>
      <mesh>
        <boxGeometry args={[width + 0.07, height + 0.07, 0.05]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.32} metalness={0.2} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.027]} rotation-y={Math.PI}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

function LogoMedallion({ url, accent }: { url: string; accent: string }) {
  const { texture } = useLogoTexture(url)
  const ref = useRef<THREE.Group>(null)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  useFrame((state) => {
    if (!ref.current || !texture) return
    if (!reducedMotion) ref.current.rotation.y = state.clock.elapsedTime * 0.7
    ref.current.position.y = 0.84 + Math.sin(state.clock.elapsedTime * 1.3) * 0.05
  })
  if (!texture) return null
  return (
    <group ref={ref} position={[0, 0.84, 0]}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.52, 0.52, 0.08, 64]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.3} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.042]}>
        <circleGeometry args={[0.485, 64]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.042]} rotation-y={Math.PI}>
        <circleGeometry args={[0.485, 64]} />
        <meshBasicMaterial map={texture} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

function ProjectBuilding({ project, onSelect }: { project: Project; onSelect: (project: Project) => void }) {
  const [hovered, setHovered] = useState(false)
  const group = useRef<THREE.Group>(null)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  useFrame((state) => {
    if (group.current && !reducedMotion) group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18 + project.position[0]) * 0.035
  })
  return (
    <group
      ref={group}
      position={project.position}
      onClick={(event) => { event.stopPropagation(); onSelect(project) }}
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default' }}
    >
      {project.hideBuilding ? (
        <>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
            <circleGeometry args={[1.05, 48]} />
            <meshStandardMaterial color="#12241f" roughness={0.9} />
          </mesh>
          {project.logo && ((project.logoShape ?? 'round') === 'round'
            ? <LogoMedallion url={project.logo} accent={project.accent} />
            : <LogoBadge url={project.logo} accent={project.accent} float />)}
        </>
      ) : (
        <>
          <BuildingBody type={project.building} accent={project.accent} />
          {project.logo ? (
            <LogoBadge url={project.logo} accent={project.accent} />
          ) : (
            <>
              <mesh position={[0, 0.78, 0.68]} castShadow>
                <boxGeometry args={[0.76, 0.58, 0.05]} />
                <meshStandardMaterial color={hovered ? '#f6ffe0' : project.accent} emissive={project.accent} emissiveIntensity={hovered ? 0.72 : 0.26} metalness={0.18} roughness={0.26} />
              </mesh>
              <mesh position={[0, 0.78, 0.72]}>
                <planeGeometry args={[0.6, 0.42]} />
                <meshBasicMaterial color="#10201d" transparent opacity={0.92} />
              </mesh>
            </>
          )}
        </>
      )}
      <mesh position={[0, 0.22, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.08, hovered ? 0.065 : 0.035, 8, 40]} />
        <meshBasicMaterial color={project.accent} transparent opacity={hovered ? 0.95 : 0.42} />
      </mesh>
    </group>
  )
}

function ZoneLandmark({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((state) => { if (ref.current) ref.current.rotation.y = -state.clock.elapsedTime * 0.15 })
  return <group ref={ref} position={position}><mesh position={[0, 0.3, 0]}><coneGeometry args={[0.62, 0.58, 5]} /><meshStandardMaterial color="#183531" emissive={color} emissiveIntensity={0.22} roughness={0.85} /></mesh><mesh position={[0, 0.76, 0]}><torusGeometry args={[0.38, 0.032, 8, 24]} /><meshBasicMaterial color={color} transparent opacity={0.7} /></mesh></group>
}

function CameraRig() {
  const { camera } = useThree()
  const controls = useThree((state) => state.controls) as unknown as OrbitControlsLike | undefined
  const selectedProjectId = usePortfolioStore((state) => state.selectedProjectId)
  const activeZone = usePortfolioStore((state) => state.activeZone)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  const destination = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const project = projects.find((item) => item.id === selectedProjectId)
    const zone = plannedZones.find((item) => item.id === activeZone)
    const focus = project?.position ?? zone?.position ?? [0, 0, 0]
    const distance = project ? 4.3 : 8.2
    destination.set(focus[0] + distance * 0.72, focus[1] + 4.35, focus[2] + distance * 0.72)
    target.set(focus[0], focus[1] + (project ? 0.75 : 0), focus[2])
    const smoothing = reducedMotion ? 1 : 0.065
    camera.position.lerp(destination, smoothing)
    if (controls) { controls.target.lerp(target, smoothing); controls.update() }
  })
  return null
}

function Scene({ onProjectSelect }: { onProjectSelect: (project: Project) => void }) {
  const setActiveZone = usePortfolioStore((state) => state.setActiveZone)
  const previewOpen = usePortfolioStore((state) => state.previewOpen)
  return <>
    <color attach="background" args={['#07100f']} /><fog attach="fog" args={['#07100f', 12, 28]} />
    <ambientLight intensity={1.25} color="#c6e9d8" />
    <directionalLight position={[4, 7, 3]} intensity={2.4} color="#fff1d3" castShadow shadow-mapSize={[768, 768]} />
    <pointLight position={[-4, 2, -2]} intensity={6} distance={10} color="#7eb8ff" /><pointLight position={[4, 2, -1]} intensity={6} distance={10} color="#e9bf82" />
    <Ground /><Avatar />
    {projects.map((project) => <ProjectBuilding key={project.id} project={project} onSelect={onProjectSelect} />)}
    {plannedZones.map((zone) => <group key={zone.id} onClick={() => setActiveZone(zone.id)}><ZoneLandmark position={zone.position} color={zone.color} /></group>)}
    <Sparkles count={52} scale={[16, 4, 16]} size={1.25} speed={0.16} color="#d7ff5f" />
    <OrbitControls makeDefault enabled={!previewOpen} enableDamping dampingFactor={0.09} minDistance={4.2} maxDistance={13} maxPolarAngle={Math.PI / 2.12} regress />
    <CameraRig />
  </>
}

export default function WorldCanvas({ onProjectSelect, onWebglError }: WorldCanvasProps) {
  const [dpr, setDpr] = useState<[number, number]>([1, 1.45])
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  const previewOpen = usePortfolioStore((state) => state.previewOpen)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    usePortfolioStore.getState().setReducedMotion(media.matches)
    const handler = (event: MediaQueryListEvent) => usePortfolioStore.getState().setReducedMotion(event.matches)
    media.addEventListener('change', handler)
    return () => media.removeEventListener('change', handler)
  }, [])
  return <Canvas shadows="percentage" dpr={dpr} frameloop={previewOpen ? 'demand' : 'always'} camera={{ position: [6, 4.6, 6], fov: 43 }} gl={{ powerPreference: 'high-performance', antialias: true }} onCreated={(state) => state.gl.setClearColor('#07100f')} onError={onWebglError}>
    <PerformanceMonitor onDecline={() => setDpr([1, 1])} onIncline={() => setDpr([1, 1.45])} flipflops={3} onFallback={() => setDpr([1, 1])} />
    <Scene onProjectSelect={onProjectSelect} />
    {reducedMotion ? null : <fog attach="fog" args={['#07100f', 12, 26]} />}
  </Canvas>
}
