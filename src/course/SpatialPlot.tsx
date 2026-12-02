import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Plot } from './Plot'
import type { Mark, Scene3D, Tone, Vec3 } from './types'

const colorVar: Record<Tone, string> = {
  ink: '--ink',
  muted: '--muted',
  active: '--orange',
  accent: '--blue',
  soft: '--axis',
}
function vector(p: Vec3) {
  return new THREE.Vector3(...p)
}
function fitScenes(scenes: Scene3D[]) {
  const box = new THREE.Box3()
  const add = (p: Vec3) => box.expandByPoint(vector(p))
  for (const s of scenes) {
    s.points.forEach((p) => add(p.position))
    s.edges?.forEach((e) => {
      add(e.a)
      add(e.b)
    })
    s.faces?.forEach((face) => face.vertices.forEach(add))
    if (s.sphere) {
      const { center: c, radius: r } = s.sphere
      add([c[0] - r, c[1] - r, c[2] - r])
      add([c[0] + r, c[1] + r, c[2] + r])
    }
  }
  const center = box.getCenter(new THREE.Vector3())
  const radius = Math.max(0.5, box.getSize(new THREE.Vector3()).length() / 2)
  return { center, radius }
}
type Fit = ReturnType<typeof fitScenes>
function disposeGroup(group: THREE.Group) {
  group.traverse((object) => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      for (const m of materials) m.dispose()
    }
  })
  group.clear()
}

function view(scene: Scene3D, fit: Fit, element: HTMLElement) {
  const style = getComputedStyle(element)
  const color = (tone: Tone = 'ink') => style.getPropertyValue(colorVar[tone]).trim()
  const group = new THREE.Group()
  for (const face of scene.faces ?? []) {
    const coords: number[] = []
    for (let i = 1; i + 1 < face.vertices.length; i++)
      coords.push(...face.vertices[0], ...face.vertices[i], ...face.vertices[i + 1])
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3))
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: color(face.tone),
        transparent: true,
        opacity: face.tone === 'active' ? 0.42 : 0.15,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
      }),
    )
    mesh.userData.selectValue = face.selectValue
    group.add(mesh)
  }
  for (const edge of scene.edges ?? []) {
    const geo = new THREE.BufferGeometry().setFromPoints([vector(edge.a), vector(edge.b)])
    group.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: color(edge.tone) })))
  }
  if (scene.sphere) {
    const geo = new THREE.SphereGeometry(scene.sphere.radius, 24, 16)
    const shell = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: color('accent'),
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
      }),
    )
    shell.position.copy(vector(scene.sphere.center))
    group.add(shell)
    for (const normal of [0, 1, 2]) {
      const ring = Array.from({ length: 65 }, (_, i) => {
        const angle = (2 * Math.PI * i) / 64
        const p = vector(scene.sphere!.center)
        p.setComponent(
          (normal + 1) % 3,
          p.getComponent((normal + 1) % 3) + scene.sphere!.radius * Math.cos(angle),
        )
        p.setComponent(
          (normal + 2) % 3,
          p.getComponent((normal + 2) % 3) + scene.sphere!.radius * Math.sin(angle),
        )
        return p
      })
      group.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(ring),
          new THREE.LineBasicMaterial({ color: color('accent'), transparent: true, opacity: 0.7 }),
        ),
      )
    }
  }
  for (const p of scene.points) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(fit.radius * (p.tone === 'active' ? 0.024 : 0.016), 12, 10),
      new THREE.MeshBasicMaterial({ color: color(p.tone) }),
    )
    mesh.position.copy(vector(p.position))
    group.add(mesh)
  }
  return group
}

function projected(scene: Scene3D, fit: Fit, angle: number): Mark[] {
  const flat = (p: Vec3): number[] => {
    const x = p[0] - fit.center.x,
      y = p[1] - fit.center.y,
      z = p[2] - fit.center.z
    const scale = 146 / fit.radius
    return [
      300 + scale * (x * Math.cos(angle) - y * Math.sin(angle)),
      172 - scale * (z * 0.85 - (x * Math.sin(angle) + y * Math.cos(angle)) * 0.46),
    ]
  }
  const marks: Mark[] = (scene.faces ?? []).map((f) => ({
    kind: 'polygon',
    points: f.vertices.map(flat),
    tone: f.tone,
    selectValue: f.selectValue,
  }))
  if (scene.sphere) {
    const [x, y] = flat(scene.sphere.center)
    marks.push({
      kind: 'circle',
      x,
      y,
      r: (146 * scene.sphere.radius) / fit.radius,
      tone: 'accent',
    })
  }
  for (const e of scene.edges ?? [])
    marks.push({ kind: 'path', points: [flat(e.a), flat(e.b)], tone: e.tone })
  for (const p of scene.points) {
    const [x, y] = flat(p.position)
    marks.push({ kind: 'point', x, y, tone: p.tone, label: p.label })
  }
  return marks
}

export default function SpatialPlot({
  scene,
  sequence,
  onValue,
}: {
  scene: Scene3D
  sequence: Scene3D[]
  onValue?: (v: number) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const fit = useMemo(() => fitScenes(sequence), [sequence])
  const api = useRef<{
    show: (s: Scene3D) => void
    reset: () => void
    rotate: (angle: number) => void
  } | null>(null)
  const latest = useRef(scene)
  latest.current = scene
  const onPick = useRef(onValue)
  onPick.current = onValue
  const [fallback, useFallback] = useState(false)
  const [angle, setAngle] = useState(0.65)
  useEffect(() => {
    const root = host.current,
      overlay = labels.current
    if (!root || !overlay) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      useFallback(true)
      return
    }
    useFallback(false)
    const element = renderer.domElement
    element.setAttribute('aria-label', 'Rotatable three-dimensional geometry')
    element.setAttribute('role', 'img')
    root.appendChild(element)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const world = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(36, 1, fit.radius * 0.015, fit.radius * 65)
    camera.up.set(0, 0, 1)
    const orbit = new OrbitControls(camera, element)
    orbit.minDistance = fit.radius * 0.5
    orbit.maxDistance = fit.radius * 14
    let geometry = new THREE.Group()
    let annotations: { position: THREE.Vector3; el: HTMLSpanElement }[] = []
    function render() {
      renderer.render(world, camera)
      const w = root!.clientWidth,
        h = root!.clientHeight
      for (const { position, el } of annotations) {
        const p = position.clone().project(camera)
        el.hidden = p.z < -1 || p.z > 1
        el.style.left = ((p.x + 1) * w) / 2 + 'px'
        el.style.top = ((1 - p.y) * h) / 2 + 'px'
      }
    }
    function reset() {
      orbit.target.copy(fit.center)
      camera.position
        .copy(fit.center)
        .add(new THREE.Vector3(1.45, -1.8, 1.25).normalize().multiplyScalar(fit.radius * 3.65))
      orbit.update()
      render()
    }
    function show(s: Scene3D) {
      world.remove(geometry)
      disposeGroup(geometry)
      geometry = view(s, fit, root!)
      world.add(geometry)
      overlay!.replaceChildren()
      annotations = []
      for (const p of s.points) {
        if (!p.label) continue
        const el = document.createElement('span')
        el.textContent = p.label
        overlay!.appendChild(el)
        annotations.push({ el, position: vector(p.position) })
      }
      render()
    }
    const resize = new ResizeObserver(() => {
      const w = root.clientWidth,
        h = root.clientHeight
      if (w && h) {
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        render()
      }
    })
    resize.observe(root)
    const theme = new MutationObserver(() => show(latest.current))
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    orbit.addEventListener('change', render)
    const rotate = (a: number) => {
      camera.position
        .sub(orbit.target)
        .applyAxisAngle(new THREE.Vector3(0, 0, 1), a)
        .add(orbit.target)
      orbit.update()
    }
    api.current = { show, reset, rotate }
    let down: [number, number] | undefined
    function start(e: PointerEvent) {
      down = [e.clientX, e.clientY]
    }
    function finish(e: PointerEvent) {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) return
      down = undefined
      const box = element.getBoundingClientRect(),
        ray = new THREE.Raycaster()
      ray.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - box.left) / box.width) * 2 - 1,
          1 - ((e.clientY - box.top) / box.height) * 2,
        ),
        camera,
      )
      const hit = ray.intersectObjects(
        geometry.children.filter((o) => o.userData.selectValue !== undefined),
        false,
      )[0]
      if (hit) onPick.current?.(hit.object.userData.selectValue)
    }
    element.addEventListener('pointerdown', start)
    element.addEventListener('pointerup', finish)
    reset()
    show(latest.current)
    return () => {
      element.removeEventListener('pointerdown', start)
      element.removeEventListener('pointerup', finish)
      api.current = null
      resize.disconnect()
      theme.disconnect()
      orbit.dispose()
      disposeGroup(geometry)
      renderer.dispose()
      renderer.forceContextLoss()
      element.remove()
      overlay.replaceChildren()
    }
  }, [fit.radius, fit.center.x, fit.center.y, fit.center.z])
  useEffect(() => {
    api.current?.show(scene)
  }, [scene])
  const rotate = (n: number) => {
    if (fallback) setAngle((a) => a + n)
    else api.current?.rotate(n)
  }
  return (
    <div className="spatial-view" data-renderer={fallback ? 'projection' : 'three'}>
      <div className="spatial-stage" ref={host}>
        {fallback && (
          <Plot
            marks={projected(scene, fit, angle)}
            title="Orthographic projection of the spatial geometry"
            onValue={onValue}
          />
        )}
        <div className="spatial-labels" ref={labels} aria-hidden="true" />
      </div>
      <div className="view-controls">
        <span>
          {fallback
            ? 'Projected view'
            : scene.faces?.some((f) => f.selectValue !== undefined)
              ? 'Pick a facet · drag to orbit'
              : 'Drag to orbit · scroll to zoom'}
        </span>
        <div>
          <button onClick={() => rotate(-Math.PI / 8)} aria-label="Rotate view left">
            ↶
          </button>
          <button onClick={() => rotate(Math.PI / 8)} aria-label="Rotate view right">
            ↷
          </button>
          <button
            onClick={() => {
              setAngle(0.65)
              api.current?.reset()
            }}
          >
            Reset view
          </button>
        </div>
      </div>
    </div>
  )
}
