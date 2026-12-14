# Portfolio 3D Experience
Branch: inline implementation from a blank workspace. Delivery: local verification before future Vercel deploy. Test runner: `npm run build` and Playwright.
Objective: create Santiago Grispo's source-verified portfolio as an interactive 3D project map with a professional 2D route.

## Specs

1. **S1 — Interactive world.** The user asked for "una experiencia 3D interactiva, innovadora, moderna y de calidad profesional" with "un pequeño mundo virtual en 3D que funcione como un mapa interactivo de mis proyectos".
   Acceptance: a navigable R3F scene renders a world, a developer avatar, clickable project spaces, orbit/zoom controls, keyboard and touch-friendly UI, and cinematic focus transitions.
   Checks: browser smoke test at desktop and mobile widths; TypeScript build.
2. **S2 — Verified projects.** The user now requires these four protagonists: "Guía de Trámites de Baradero", "JC Barber", "Sistema de Pasajes Municipal", and "Rulito Alfajores Artesanales". The user also said "No inventes datos personales, experiencia laboral, números de teléfono ni redes sociales que no estén confirmadas." and "No modifiques los repositorios originales.".
   Acceptance: visible project data is limited to public GitHub evidence or explicitly marked as unavailable; missing repositories never receive invented technologies, screenshots, publication URLs, or features; every project retains its exact supplied GitHub URL.
   Checks: metadata validation and four project link assertions.
3. **S3 — Project exploration.** The user requires: "La cámara debe acercarse al edificio mediante una animación"; "Debe aparecer un celular o monitor tridimensional mostrando la página real del proyecto"; "Utiliza iframes para mostrar las páginas reales cuando sea técnicamente posible"; and "Debe poder regresar fácilmente al mapa".
   Acceptance: selecting any of the four buildings focuses the camera, opens a safe project sheet with an interactive iframe only for a verified published URL, a screenshot/alternative state when needed, GitHub action, and map return; preview scrolling must not move the map.
   Checks: Playwright opens all four project sheets, verifies action states, and scrolls the preview.
4. **S4 — Zones and navigation.** The user requires a mobile-first bottom menu with "Inicio", "Explorar", "Proyectos", "Sobre mí", and "Contacto", plus direct selection of every project without walking the map.
   Acceptance: touch navigation works at 360, 390, and 430 pixels; menu and buttons are at least 44px; the map remains touch-orbitable; preview mode disables map controls; all content is Spanish de Argentina.
   Checks: Playwright mobile viewport navigation and horizontal overflow assertions.
5. **S5 — Performance and fallback.** The user requires "carga rápida", "Calidad gráfica adaptable", "Pausa del escenario 3D mientras se visualiza un proyecto", and "Alternativa 2D para dispositivos sin soporte WebGL".
   Acceptance: mobile-first layout, capped DPR, low-resource shadows, lazy project preview, paused/hidden map controls during preview, reduced-motion support, and an explicit 2D route.
   Checks: production build, mobile smoke test, and reduced-motion assertion.

## Tasks

- T1 [S1, S4] inline — mobile-first shell, Argentine Spanish copy, bottom navigation, touch controls, zones, avatar, city landmarks — IN PROGRESS
- T2 [S2, S3] inline — four supplied repositories, evidence states, verified publication metadata, 3D screen preview, safe iframe/alternative states — IN PROGRESS
- T3 [S5] inline — mobile performance, lazy preview, paused canvas, 2D fallback, Playwright viewport coverage — IN PROGRESS

## Log

L1. User request: "Quiero que desarrolles desde cero mi portafolio profesional como desarrollador de software. No quiero una página web tradicional ni una plantilla genérica. Quiero una experiencia 3D interactiva, innovadora, moderna y de calidad profesional, que sorprenda a los potenciales clientes."
L2. Installed and reviewed the requested Three.js, motion, frontend, and R3F skills. The requested `diegosouzapw/awesome-omni-skill` source did not complete within repeated clone timeouts; `flaeren/immersive-3d-web` was installed as the equivalent alternative and reported safe with 0 alerts by skills.sh.
L3. GitHub API inspection found public repositories including `jcbarber`, `mapabaradrive`, `mandaly`, `templofitness`, `bcn.gym`, and `Afiche-Bodeg-n`. JC Barber has verified demo URL `https://jcbarber.vercel.app`; BARA-DRIVE is public with Python/JavaScript/CSS/PowerShell and no README at `develop/README.md`; Mandaly has verified demo URL `https://mandaly.vercel.app` and README identifies a static HTML/Tailwind/JavaScript relaxation site.
L4. Implemented the first functional portfolio slice in `src/`: procedural R3F world, project hubs, camera focus, HUD/minimap, direct zone navigation, traditional map, GitHub-safe project validation, responsive styling, reduced-motion handling, and adaptive DPR. Added Vite/TypeScript dependencies and generated `package-lock.json`.
L5. Verification: `npm run build` passes with TypeScript and Vite production output. The build reports a non-blocking 1.17 MB JavaScript chunk warning; Playwright browser smoke coverage remains pending because no Playwright runner is installed in the workspace.
L6. User correction/request: "Necesito que mejores el portafolio que estamos desarrollando, utilizando todas las skills de diseño, Three.js, React Three Fiber y animaciones que instalamos anteriormente." The user requires a mobile-first Argentine-Spanish redesign, four supplied real repositories, safe real-page previews, a fixed mobile bottom menu, professional identity copy, and Playwright checks at 360, 390, and 430 pixels plus tablet and desktop sizes. The user explicitly authorizes autonomous implementation and correction without modifying original repositories.
