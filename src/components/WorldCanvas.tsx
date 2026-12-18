import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { plannedZones, projects, type BuildingType, type Project } from '../data/projects'
import { touchMove } from '../lib/moveInput'
import { usePortfolioStore } from '../store/portfolio'

type WorldCanvasProps = {
  onProjectSelect: (project: Project) => void
  onWebglError: () => void
}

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

type MutablePositionRef = { current: THREE.Vector3 }
type MutableNumberRef = { current: number }

const WALK_SPEED = 2.75
const MANUAL_SPEED = 3.35
const STAND_DISTANCE = 1.55
const WELCOME_CAMERA = [6, 4.6, 6] as const
const MIN_ZOOM = 0.68
const MAX_ZOOM = 1.4
const MIN_TILT = -0.55
const MAX_TILT = 0.35
const MIN_PHI = 0.42
const MAX_PHI = Math.PI / 2.12 - 0.03
const MANUAL_RADIUS = 7.75
const PROJECT_COLLISION_RADIUS = 1.32
const ZONE_COLLISION_RADIUS = 1.05
const WELCOME_THETA = Math.atan2(WELCOME_CAMERA[0], WELCOME_CAMERA[2])

const obstacles = [
  ...projects.map((project) => ({ x: project.position[0], z: project.position[2], radius: PROJECT_COLLISION_RADIUS })),
  ...plannedZones.map((zone) => ({ x: zone.position[0], z: zone.position[2], radius: ZONE_COLLISION_RADIUS })),
]

function resolveManualPosition(x: number, z: number) {
  let px = x
  let pz = z
  for (let pass = 0; pass < 2; pass++) {
    for (const obstacle of obstacles) {
      const dx = px - obstacle.x
      const dz = pz - obstacle.z
      const distance = Math.hypot(dx, dz)
      if (distance < obstacle.radius) {
        if (distance < 0.0001) {
          px = obstacle.x + obstacle.radius
          pz = obstacle.z
        } else {
          px = obstacle.x + (dx / distance) * obstacle.radius
          pz = obstacle.z + (dz / distance) * obstacle.radius
        }
      }
    }
  }
  const radius = Math.hypot(px, pz)
  if (radius > MANUAL_RADIUS) {
    px = (px / radius) * MANUAL_RADIUS
    pz = (pz / radius) * MANUAL_RADIUS
  }
  return { x: px, z: pz }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function getFocusPoint(selectedProjectId: string | null, activeZone: string): [number, number, number] | null {
  const project = projects.find((item) => item.id === selectedProjectId)
  if (project) return project.position
  const zone = plannedZones.find((item) => item.id === activeZone)
  if (zone) return zone.position
  return null
}

function getStandPoint(point: [number, number, number] | null) {
  if (!point) return { x: 0, z: 0, hasTarget: false }
  const length = Math.hypot(point[0], point[2])
  if (length < 0.001) return { x: 0, z: 0, hasTarget: false }
  const standLength = Math.max(0, length - STAND_DISTANCE)
  return { x: (point[0] / length) * standLength, z: (point[2] / length) * standLength, hasTarget: true }
}

function shortestAngleDelta(from: number, to: number) {
  let diff = (to - from) % (Math.PI * 2)
  if (diff > Math.PI) diff -= Math.PI * 2
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

const MANUAL_KEYS: Record<string, string> = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
}

function Avatar({ positionRef, cameraYawRef }: { positionRef: MutablePositionRef; cameraYawRef: MutableNumberRef }) {
  const gl = useThree((state) => state.gl)
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const legLeft = useRef<THREE.Group>(null)
  const legRight = useRef<THREE.Group>(null)
  const armLeft = useRef<THREE.Group>(null)
  const armRight = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const selectedProjectId = usePortfolioStore((state) => state.selectedProjectId)
  const activeZone = usePortfolioStore((state) => state.activeZone)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  const position = useRef(new THREE.Vector3())
  const heading = useRef(0)
  const stride = useRef(0)
  const keys = useRef(new Set<string>())
  const lastSnapshot = useRef('')

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const store = usePortfolioStore.getState()
      if (store.previewOpen || event.altKey || event.ctrlKey || event.metaKey) return
      const element = event.target as HTMLElement | null
      if (element && (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT' || element.isContentEditable)) return
      const direction = MANUAL_KEYS[event.code]
      if (!direction) return
      if (event.code.startsWith('Arrow')) event.preventDefault()
      keys.current.add(direction)
      if (!store.manualControl) store.setManualControl(true)
    }
    const onKeyUp = (event: KeyboardEvent) => {
      const direction = MANUAL_KEYS[event.code]
      if (direction) keys.current.delete(direction)
    }
    const clearKeys = () => keys.current.clear()
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      keys.current.clear()
    }
  }, [])

  useFrame((state, delta) => {
    if (!root.current) return
    const dt = Math.min(delta, 0.05)
    const point = getFocusPoint(selectedProjectId, activeZone)
    const stand = getStandPoint(point)
    const current = position.current
    const manual = usePortfolioStore.getState().manualControl
    let walking = false

    if (manual) {
      const activeKeys = keys.current
      let inputX = 0
      let inputZ = 0
      if (activeKeys.has('up')) inputZ += 1
      if (activeKeys.has('down')) inputZ -= 1
      if (activeKeys.has('left')) inputX -= 1
      if (activeKeys.has('right')) inputX += 1
      inputX += touchMove.x
      inputZ += touchMove.y
      const magnitude = Math.hypot(inputX, inputZ)
      if (magnitude > 0.12) {
        const amount = magnitude > 1 ? 1 / magnitude : 1
        const theta = WELCOME_THETA + cameraYawRef.current
        const forwardX = -Math.sin(theta)
        const forwardZ = -Math.cos(theta)
        const rightX = -forwardZ
        const rightZ = forwardX
        const moveX = (rightX * inputX + forwardX * inputZ) * amount
        const moveZ = (rightZ * inputX + forwardZ * inputZ) * amount
        const next = resolveManualPosition(current.x + moveX * MANUAL_SPEED * dt, current.z + moveZ * MANUAL_SPEED * dt)
        current.x = next.x
        current.z = next.z
        heading.current += shortestAngleDelta(heading.current, Math.atan2(moveX, moveZ)) * Math.min(1, dt * 12)
        stride.current += dt * 10
        walking = true
      }
    } else {
      const dx = stand.x - current.x
      const dz = stand.z - current.z
      const distance = Math.hypot(dx, dz)
      if (distance > 0.01) {
        if (reducedMotion) {
          current.x = stand.x
          current.z = stand.z
        } else {
          const step = Math.min(WALK_SPEED * dt, distance)
          current.x += (dx / distance) * step
          current.z += (dz / distance) * step
          heading.current += shortestAngleDelta(heading.current, Math.atan2(dx, dz)) * Math.min(1, dt * 9)
          stride.current += dt * 10
          walking = true
        }
      } else if (!reducedMotion) {
        const lookAt = point ?? [4, 0, 4]
        const lookX = lookAt[0] - current.x
        const lookZ = lookAt[2] - current.z
        if (Math.hypot(lookX, lookZ) > 0.05) {
          heading.current += shortestAngleDelta(heading.current, Math.atan2(lookX, lookZ)) * Math.min(1, dt * 5)
        }
      }
    }

    const radius = Math.hypot(current.x, current.z)
    const groundBlend = THREE.MathUtils.clamp((radius - 1.05) / 0.45, 0, 1)
    const groundY = THREE.MathUtils.lerp(0.08, -0.08, groundBlend)
    root.current.position.set(current.x, groundY - 0.055, current.z)
    root.current.rotation.y = heading.current
    positionRef.current.set(current.x, 0, current.z)

    const canvas = gl.domElement
    const snapshot = `${current.x.toFixed(2)}:${current.z.toFixed(2)}:${heading.current.toFixed(2)}:${walking}:${manual}`
    if (snapshot !== lastSnapshot.current) {
      lastSnapshot.current = snapshot
      canvas.dataset.avatarX = current.x.toFixed(3)
      canvas.dataset.avatarZ = current.z.toFixed(3)
      canvas.dataset.avatarHeading = heading.current.toFixed(3)
      canvas.dataset.avatarMoving = walking ? 'true' : 'false'
      canvas.dataset.avatarMode = manual ? 'manual' : 'auto'
    }

    const ease = 1 - Math.exp(-dt * 11)
    const swing = walking ? Math.sin(stride.current) * 0.65 : 0
    if (legLeft.current) legLeft.current.rotation.x += (swing - legLeft.current.rotation.x) * ease
    if (legRight.current) legRight.current.rotation.x += (-swing - legRight.current.rotation.x) * ease
    if (armLeft.current) armLeft.current.rotation.x += (-swing * 0.65 - armLeft.current.rotation.x) * ease
    if (armRight.current) armRight.current.rotation.x += (swing * 0.65 - armRight.current.rotation.x) * ease
    if (body.current) {
      const bob = reducedMotion ? 0 : walking ? Math.abs(Math.cos(stride.current)) * 0.05 : Math.sin(state.clock.elapsedTime * 1.9) * 0.022
      body.current.position.y += (0.44 + bob - body.current.position.y) * ease
      body.current.rotation.x += ((walking ? 0.11 : 0) - body.current.rotation.x) * ease
    }
    if (ring.current) {
      const pulse = reducedMotion ? 1 : 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.06
      ring.current.scale.setScalar(pulse)
    }
  })

  return (
    <group ref={root}>
      <mesh ref={ring} position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[0.46, 0.022, 8, 40]} />
        <meshBasicMaterial color="#d7ff5f" transparent opacity={0.5} />
      </mesh>

      <mesh castShadow position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.17, 0.165, 0.11, 16]} />
        <meshStandardMaterial color="#3d5f82" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.505, 0]}>
        <cylinderGeometry args={[0.173, 0.173, 0.026, 16]} />
        <meshStandardMaterial color="#1c2733" roughness={0.7} />
      </mesh>

      <group ref={body} position={[0, 0.44, 0]}>
        <mesh castShadow position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.235, 0.29, 0.42, 18]} />
          <meshStandardMaterial color="#ece5d4" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, 0.41, 0]} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.085, 0.28, 4, 12]} />
          <meshStandardMaterial color="#ece5d4" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.295, 0.295, 0.035, 18]} />
          <meshStandardMaterial color="#d8d0bd" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.29, 0.256]} rotation-z={Math.PI / 4}>
          <boxGeometry args={[0.07, 0.07, 0.006]} />
          <meshStandardMaterial color="#d7ff5f" emissive="#516421" emissiveIntensity={0.3} roughness={0.5} />
        </mesh>

        <mesh castShadow position={[0, 0.51, 0]}>
          <cylinderGeometry args={[0.065, 0.07, 0.18, 12]} />
          <meshStandardMaterial color="#e2ad84" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.82, 0]}>
          <icosahedronGeometry args={[0.205, 1]} />
          <meshStandardMaterial color="#e2ad84" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.83, -0.005]}>
          <sphereGeometry args={[0.212, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2b211b" roughness={0.85} />
        </mesh>
        <mesh position={[-0.2, 0.81, 0]} scale={[0.6, 1, 0.8]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#e2ad84" roughness={0.6} />
        </mesh>
        <mesh position={[0.2, 0.81, 0]} scale={[0.6, 1, 0.8]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial color="#e2ad84" roughness={0.6} />
        </mesh>
        <mesh position={[-0.062, 0.8, 0.192]}><sphereGeometry args={[0.026, 10, 10]} /><meshBasicMaterial color="#101915" /></mesh>
        <mesh position={[0.062, 0.8, 0.192]}><sphereGeometry args={[0.026, 10, 10]} /><meshBasicMaterial color="#101915" /></mesh>
        <mesh position={[0, 0.775, 0.2]}><sphereGeometry args={[0.022, 8, 8]} /><meshStandardMaterial color="#d29b72" roughness={0.6} /></mesh>
        <mesh position={[0, 0.745, 0.188]} rotation-z={Math.PI}>
          <torusGeometry args={[0.04, 0.007, 6, 14, Math.PI]} />
          <meshBasicMaterial color="#7c4b3a" />
        </mesh>

        <group ref={armLeft} position={[-0.28, 0.4, 0]} rotation-z={-0.14}>
          <mesh castShadow position={[0, -0.055, 0]}>
            <cylinderGeometry args={[0.095, 0.082, 0.17, 12]} />
            <meshStandardMaterial color="#ece5d4" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.135, 0]}>
            <cylinderGeometry args={[0.084, 0.084, 0.022, 12]} />
            <meshStandardMaterial color="#d8d0bd" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, -0.245, 0]}>
            <capsuleGeometry args={[0.04, 0.19, 4, 10]} />
            <meshStandardMaterial color="#e2ad84" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -0.39, 0]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#e2ad84" roughness={0.6} />
          </mesh>
        </group>
        <group ref={armRight} position={[0.28, 0.4, 0]} rotation-z={0.14}>
          <mesh castShadow position={[0, -0.055, 0]}>
            <cylinderGeometry args={[0.095, 0.082, 0.17, 12]} />
            <meshStandardMaterial color="#ece5d4" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.135, 0]}>
            <cylinderGeometry args={[0.084, 0.084, 0.022, 12]} />
            <meshStandardMaterial color="#d8d0bd" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, -0.245, 0]}>
            <capsuleGeometry args={[0.04, 0.19, 4, 10]} />
            <meshStandardMaterial color="#e2ad84" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -0.39, 0]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#e2ad84" roughness={0.6} />
          </mesh>
        </group>
      </group>

      <group ref={legLeft} position={[-0.105, 0.44, 0]}>
        <mesh castShadow position={[0, -0.115, 0]}>
          <cylinderGeometry args={[0.085, 0.075, 0.35, 12]} />
          <meshStandardMaterial color="#3d5f82" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.275, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.03, 12]} />
          <meshStandardMaterial color="#50759a" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, -0.368, 0.05]}>
          <boxGeometry args={[0.145, 0.034, 0.235]} />
          <meshStandardMaterial color="#f2efe5" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, -0.315, 0.045]}>
          <boxGeometry args={[0.13, 0.072, 0.21]} />
          <meshStandardMaterial color="#202b36" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.304, 0.05]}>
          <boxGeometry args={[0.134, 0.014, 0.14]} />
          <meshStandardMaterial color="#f2efe5" roughness={0.7} />
        </mesh>
        {[0.07, 0.095, 0.12].map((laceZ) => (
          <mesh key={laceZ} position={[0, -0.276, laceZ]}>
            <boxGeometry args={[0.062, 0.006, 0.01]} />
            <meshStandardMaterial color="#f2efe5" roughness={0.7} />
          </mesh>
        ))}
      </group>
      <group ref={legRight} position={[0.105, 0.44, 0]}>
        <mesh castShadow position={[0, -0.115, 0]}>
          <cylinderGeometry args={[0.085, 0.075, 0.35, 12]} />
          <meshStandardMaterial color="#3d5f82" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.275, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.03, 12]} />
          <meshStandardMaterial color="#50759a" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, -0.368, 0.05]}>
          <boxGeometry args={[0.145, 0.034, 0.235]} />
          <meshStandardMaterial color="#f2efe5" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0, -0.315, 0.045]}>
          <boxGeometry args={[0.13, 0.072, 0.21]} />
          <meshStandardMaterial color="#202b36" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.304, 0.05]}>
          <boxGeometry args={[0.134, 0.014, 0.14]} />
          <meshStandardMaterial color="#f2efe5" roughness={0.7} />
        </mesh>
        {[0.07, 0.095, 0.12].map((laceZ) => (
          <mesh key={laceZ} position={[0, -0.276, laceZ]}>
            <boxGeometry args={[0.062, 0.006, 0.01]} />
            <meshStandardMaterial color="#f2efe5" roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function createBarberPoleTexture() {
  const size = 256
  const period = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) return null
  const image = context.createImageData(size, size)
  const palette = [
    [198, 40, 40],
    [246, 241, 231],
    [29, 78, 216],
  ]
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const band = ((x + y) % period + period) % period
      const color = band < 22 ? palette[0] : band < 44 ? palette[1] : palette[2]
      const index = (y * size + x) * 4
      image.data[index] = color[0]
      image.data[index + 1] = color[1]
      image.data[index + 2] = color[2]
      image.data[index + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function BarberPole({ accent }: { accent: string }) {
  const rotor = useRef<THREE.Group>(null)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  const texture = useMemo(() => createBarberPoleTexture(), [])
  useFrame((state) => {
    if (!rotor.current || reducedMotion) return
    rotor.current.rotation.y = state.clock.elapsedTime * 1.7
  })
  return (
    <group>
      <mesh position={[0, 0.44, 0]}><sphereGeometry args={[0.105, 20, 14]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} metalness={0.65} roughness={0.28} /></mesh>
      <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.185, 0.185, 0.06, 24]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} metalness={0.6} roughness={0.3} /></mesh>
      <group ref={rotor}>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.7, 24]} />
          {texture
            ? <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.28} roughness={0.32} metalness={0.12} />
            : <meshStandardMaterial color={accent} roughness={0.4} />}
        </mesh>
      </group>
      <mesh position={[0, -0.37, 0]}><cylinderGeometry args={[0.185, 0.185, 0.06, 24]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} metalness={0.6} roughness={0.3} /></mesh>
      <mesh position={[0, -0.44, 0]}><sphereGeometry args={[0.105, 20, 14]} /><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} metalness={0.65} roughness={0.28} /></mesh>
    </group>
  )
}

function BuildingBody({ type, accent }: { type: BuildingType; accent: string }) {
  if (type === 'barberia') {
    return <>
      <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[1.35, 1.7, 1.05]} /><meshStandardMaterial color="#263a3b" roughness={0.42} metalness={0.2} /></mesh>
      <mesh position={[0, 1.88, 0]} castShadow><cylinderGeometry args={[0.78, 0.78, 0.18, 32]} /><meshStandardMaterial color="#172528" roughness={0.4} /></mesh>
      <group position={[0.54, 1.1, 0.54]}><BarberPole accent={accent} /></group>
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
      onClick={(event) => { event.stopPropagation(); if (event.delta > 6) return; onSelect(project) }}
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

function CameraRig({ avatarPosition, cameraYawRef }: { avatarPosition: MutablePositionRef; cameraYawRef: MutableNumberRef }) {
  const camera = useThree((state) => state.camera)
  const gl = useThree((state) => state.gl)
  const selectedProjectId = usePortfolioStore((state) => state.selectedProjectId)
  const activeZone = usePortfolioStore((state) => state.activeZone)
  const reducedMotion = usePortfolioStore((state) => state.reducedMotion)
  const destination = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  const smoothedTarget = useMemo(() => new THREE.Vector3(0, 0.65, 0), [])
  const baseOffset = useMemo(() => new THREE.Vector3(), [])
  const orbitOffset = useMemo(() => new THREE.Vector3(), [])
  const spherical = useMemo(() => new THREE.Spherical(), [])
  const yaw = useRef(0)
  const tilt = useRef(0)
  const zoom = useRef(1)
  const yawTarget = useRef(0)
  const tiltTarget = useRef(0)
  const zoomTarget = useRef(1)
  const lastSnapshot = useRef('')

  useEffect(() => {
    const element = gl.domElement
    element.style.touchAction = 'none'
    const pointers = new Map<number, { x: number; y: number }>()
    let pinchStartDistance = 0
    let pinchStartZoom = 1
    const getPinchDistance = () => {
      const [first, second] = [...pointers.values()]
      return first && second ? Math.hypot(first.x - second.x, first.y - second.y) : 0
    }
    const onPointerDown = (event: PointerEvent) => {
      if (usePortfolioStore.getState().previewOpen) return
      if (event.pointerType === 'mouse' && event.button !== 0) return
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      try { element.setPointerCapture(event.pointerId) } catch { /* pointer capture can fail if the pointer already ended */ }
      if (pointers.size === 2) {
        pinchStartDistance = getPinchDistance()
        pinchStartZoom = zoomTarget.current
      }
    }
    const onPointerMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId)
      if (!previous) return
      const current = { x: event.clientX, y: event.clientY }
      if (pointers.size === 1) {
        const dx = current.x - previous.x
        const dy = current.y - previous.y
        const sensitivity = event.pointerType === 'mouse' ? 0.0052 : 0.0068
        yawTarget.current -= dx * sensitivity
        tiltTarget.current = clamp(tiltTarget.current - dy * sensitivity * 0.75, MIN_TILT, MAX_TILT)
      }
      pointers.set(event.pointerId, current)
      if (pointers.size === 2 && pinchStartDistance > 0) {
        const distance = getPinchDistance()
        if (distance > 0) zoomTarget.current = clamp(pinchStartZoom * (pinchStartDistance / distance), MIN_ZOOM, MAX_ZOOM)
      }
    }
    const releasePointer = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (pointers.size < 2) pinchStartDistance = 0
    }
    const onWheel = (event: WheelEvent) => {
      if (usePortfolioStore.getState().previewOpen) return
      event.preventDefault()
      zoomTarget.current = clamp(zoomTarget.current * Math.exp(event.deltaY * 0.0012), MIN_ZOOM, MAX_ZOOM)
    }
    element.addEventListener('pointerdown', onPointerDown)
    element.addEventListener('pointermove', onPointerMove)
    element.addEventListener('pointerup', releasePointer)
    element.addEventListener('pointercancel', releasePointer)
    element.addEventListener('lostpointercapture', releasePointer)
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      element.removeEventListener('pointerdown', onPointerDown)
      element.removeEventListener('pointermove', onPointerMove)
      element.removeEventListener('pointerup', releasePointer)
      element.removeEventListener('pointercancel', releasePointer)
      element.removeEventListener('lostpointercapture', releasePointer)
      element.removeEventListener('wheel', onWheel)
    }
  }, [gl])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 12)
    yaw.current += (yawTarget.current - yaw.current) * ease
    tilt.current += (tiltTarget.current - tilt.current) * ease
    zoom.current += (zoomTarget.current - zoom.current) * ease
    cameraYawRef.current = yaw.current

    const focus = getFocusPoint(selectedProjectId, activeZone)
    const avatar = avatarPosition.current
    const manual = usePortfolioStore.getState().manualControl
    if (manual) {
      target.set(avatar.x, 0.65, avatar.z)
      destination.set(avatar.x + WELCOME_CAMERA[0], WELCOME_CAMERA[1], avatar.z + WELCOME_CAMERA[2])
    } else if (focus) {
      const focusLength = Math.hypot(focus[0], focus[2]) || 1
      const radialX = focus[0] / focusLength
      const radialZ = focus[2] / focusLength
      const sideX = -radialZ
      const sideZ = radialX
      const midX = (avatar.x + focus[0]) / 2
      const midZ = (avatar.z + focus[2]) / 2
      target.set(midX, 1.05, midZ)
      destination.set(midX + sideX * 5.1, 4.35, midZ + sideZ * 5.1)
    } else {
      target.set(0, 0.65, 0)
      destination.set(WELCOME_CAMERA[0], WELCOME_CAMERA[1], WELCOME_CAMERA[2])
    }

    baseOffset.copy(destination).sub(target)
    spherical.setFromVector3(baseOffset)
    orbitOffset.setFromSphericalCoords(
      clamp(spherical.radius * zoom.current, 4, 14),
      clamp(spherical.phi + tilt.current, MIN_PHI, MAX_PHI),
      spherical.theta + yaw.current,
    )
    destination.copy(target).add(orbitOffset)

    const smoothing = reducedMotion ? 1 : 0.085
    camera.position.lerp(destination, smoothing)
    smoothedTarget.lerp(target, smoothing)
    camera.lookAt(smoothedTarget)

    const snapshot = `${yaw.current.toFixed(3)}:${tilt.current.toFixed(3)}:${zoom.current.toFixed(3)}`
    if (snapshot !== lastSnapshot.current) {
      lastSnapshot.current = snapshot
      gl.domElement.dataset.cameraYaw = yaw.current.toFixed(3)
      gl.domElement.dataset.cameraTilt = tilt.current.toFixed(3)
      gl.domElement.dataset.cameraZoom = zoom.current.toFixed(3)
    }
  })
  return null
}

function Scene({ onProjectSelect }: { onProjectSelect: (project: Project) => void }) {
  const setActiveZone = usePortfolioStore((state) => state.setActiveZone)
  const setSelectedProject = usePortfolioStore((state) => state.setSelectedProject)
  const setManualControl = usePortfolioStore((state) => state.setManualControl)
  const setMobileTab = usePortfolioStore((state) => state.setMobileTab)
  const avatarPosition = useRef(new THREE.Vector3())
  const cameraYaw = useRef(0)
  const goToZone = (zoneId: string) => {
    setManualControl(false)
    setActiveZone(zoneId)
    setSelectedProject(null)
    setMobileTab(zoneId === 'about' ? 'sobre-mi' : zoneId === 'contact' ? 'contacto' : 'explorar')
  }
  return <>
    <color attach="background" args={['#07100f']} /><fog attach="fog" args={['#07100f', 12, 28]} />
    <ambientLight intensity={1.25} color="#c6e9d8" />
    <directionalLight position={[4, 7, 3]} intensity={2.4} color="#fff1d3" castShadow shadow-mapSize={[768, 768]} />
    <pointLight position={[-4, 2, -2]} intensity={6} distance={10} color="#7eb8ff" /><pointLight position={[4, 2, -1]} intensity={6} distance={10} color="#e9bf82" />
    <Ground />
    <Avatar positionRef={avatarPosition} cameraYawRef={cameraYaw} />
    {projects.map((project) => <ProjectBuilding key={project.id} project={project} onSelect={onProjectSelect} />)}
    {plannedZones.map((zone) => <group key={zone.id} onClick={(event) => { if (event.delta > 6) return; goToZone(zone.id) }}><ZoneLandmark position={zone.position} color={zone.color} /></group>)}
    <Sparkles count={52} scale={[16, 4, 16]} size={1.25} speed={0.16} color="#d7ff5f" />
    <CameraRig avatarPosition={avatarPosition} cameraYawRef={cameraYaw} />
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
