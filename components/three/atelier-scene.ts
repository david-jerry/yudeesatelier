import * as THREE from "three"

/**
 * Procedural atelier scene (DESIGN.md §8): a lathe-turned dress form on a stand,
 * wrapped by a satin ribbon. Framework-free so it can be unit-tested and disposed
 * cleanly; the React wrapper only mounts it and feeds scroll progress.
 */

// Torso profile as [radius, height]. Revolved around Y, then flattened front-to-back.
const TORSO_PROFILE: [number, number][] = [
	[0, 1.6],
	[0.07, 1.6],
	[0.09, 1.52],
	[0.1, 1.4],
	[0.2, 1.33],
	[0.42, 1.27],
	[0.6, 1.16],
	[0.68, 1.0],
	[0.69, 0.82],
	[0.63, 0.6],
	[0.51, 0.34],
	[0.46, 0.16],
	[0.48, 0.0],
	[0.57, -0.22],
	[0.65, -0.44],
	[0.67, -0.62],
	[0.62, -0.76],
	[0.44, -0.82],
	[0, -0.84],
]
const BODY_DEPTH = 0.74 // z scale: a torso is deeper side to side than front to back

const radiusAt = (y: number) => {
	for (let i = 0; i < TORSO_PROFILE.length - 1; i++) {
		const [r1, y1] = TORSO_PROFILE[i]
		const [r2, y2] = TORSO_PROFILE[i + 1]
		if (y <= y1 && y >= y2) return r1 + ((y - y1) / (y2 - y1)) * (r2 - r1)
	}
	return 0
}

const RIBBON_SEGMENTS = 420
const RIBBON_WIDTH = 0.13
const RIBBON_TURNS = 2.35

/** A flat satin band spiralling up the form, following the body with a small gap. */
const buildRibbon = () => {
	const positions = new Float32Array((RIBBON_SEGMENTS + 1) * 2 * 3)
	const uvs = new Float32Array((RIBBON_SEGMENTS + 1) * 2 * 2)
	const indices: number[] = []
	for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
		const t = i / RIBBON_SEGMENTS
		const angle = t * Math.PI * 2 * RIBBON_TURNS
		const y = THREE.MathUtils.lerp(-0.66, 1.02, t) + Math.sin(t * Math.PI * 5) * 0.05
		// The tails float away from the body at both ends.
		const lift = 0.05 + Math.pow(Math.abs(t - 0.5) * 2, 6) * 0.38
		const r = radiusAt(y) + lift
		const x = Math.cos(angle) * r
		const z = Math.sin(angle) * r * BODY_DEPTH
		const tilt = Math.sin(t * Math.PI * 3) * 0.35 // the band twists gently as it climbs
		const half = RIBBON_WIDTH / 2
		const dx = Math.cos(angle) * Math.sin(tilt) * half
		const dz = Math.sin(angle) * Math.sin(tilt) * half
		const dy = Math.cos(tilt) * half
		positions.set([x - dx, y - dy, z - dz, x + dx, y + dy, z + dz], i * 6)
		uvs.set([t, 0, t, 1], i * 4)
		if (i < RIBBON_SEGMENTS) {
			const a = i * 2
			indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
		}
	}
	const geometry = new THREE.BufferGeometry()
	geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
	geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2))
	geometry.setIndex(indices)
	geometry.computeVertexNormals()
	return geometry
}

const buildShadowTexture = () => {
	const canvas = document.createElement("canvas")
	canvas.width = canvas.height = 128
	const ctx = canvas.getContext("2d")
	if (ctx) {
		const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
		g.addColorStop(0, "rgba(0,0,0,0.55)")
		g.addColorStop(1, "rgba(0,0,0,0)")
		ctx.fillStyle = g
		ctx.fillRect(0, 0, 128, 128)
	}
	return new THREE.CanvasTexture(canvas)
}

export type AtelierScene = {
	/** 0 at the top of the hero, 1 when the pinned scroll has finished. */
	setProgress: (progress: number) => void
	setPointer: (x: number, y: number) => void
	start: () => void
	stop: () => void
	resize: () => void
	dispose: () => void
}

/**
 * "hero" fills the screen and lets the stand run off the bottom (home).
 * "full" pulls back so the whole form, finial to base, stays in frame at a fixed
 * 30° field of view, so HTML overlays can be placed against it by height (about).
 */
export type AtelierFraming = "hero" | "full"

type Framing = { distance: number; closeUp: number; lookY: number; fixedFov: boolean }

const FRAMINGS: Record<AtelierFraming, Framing> = {
	hero: { distance: 7.2, closeUp: 4.6, lookY: 0.1, fixedFov: false },
	full: { distance: 9.2, closeUp: 7.4, lookY: 0, fixedFov: true },
}

type Options = { reducedMotion: boolean; framing?: AtelierFraming }

export const createAtelierScene = (
	canvas: HTMLCanvasElement,
	{ reducedMotion, framing = "hero" }: Options,
): AtelierScene => {
	const view = FRAMINGS[framing]
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" })
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
	renderer.outputColorSpace = THREE.SRGBColorSpace
	renderer.toneMapping = THREE.ACESFilmicToneMapping
	renderer.toneMappingExposure = 1.05

	const scene = new THREE.Scene()
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
	camera.position.set(0, 0.25, view.distance)

	// Lighting: soft key, cool rim from behind, low fill. Monochrome only.
	scene.add(new THREE.HemisphereLight(0xf5f3ef, 0x0b0b0b, 0.55))
	const key = new THREE.DirectionalLight(0xfff8ee, 2.2)
	key.position.set(-3, 4, 5)
	scene.add(key)
	const rim = new THREE.DirectionalLight(0xffffff, 3.2)
	rim.position.set(3.5, 2, -4)
	scene.add(rim)
	const fill = new THREE.PointLight(0xffffff, 6, 12)
	fill.position.set(2, -1, 3)
	scene.add(fill)

	const form = new THREE.Group()
	scene.add(form)

	// Torso in a linen-bone material so it reads against the ink background.
	const torsoGeometry = new THREE.LatheGeometry(
		TORSO_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)),
		96,
	)
	torsoGeometry.scale(1, 1, BODY_DEPTH)
	const linen = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.92, metalness: 0 })
	form.add(new THREE.Mesh(torsoGeometry, linen))

	// Finial on the neck, pole and base in dark metal (the mark's knob and stand).
	const metal = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.38, metalness: 0.75 })
	const finial = new THREE.Mesh(new THREE.SphereGeometry(0.075, 32, 16), metal)
	finial.position.y = 1.67
	const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 24), metal)
	pole.position.y = -1.58
	const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 64), metal)
	base.position.y = -2.33
	form.add(finial, pole, base)

	// The ribbon: the mark's sash, in satin.
	const ribbonGeometry = buildRibbon()
	const satin = new THREE.MeshPhysicalMaterial({
		color: 0xf5f3ef,
		roughness: 0.32,
		metalness: 0,
		sheen: 1,
		sheenRoughness: 0.35,
		sheenColor: new THREE.Color(0xffffff),
		clearcoat: 0.25,
		side: THREE.DoubleSide,
	})
	const ribbon = new THREE.Mesh(ribbonGeometry, satin)
	form.add(ribbon)
	const ribbonIndexCount = ribbonGeometry.index?.count ?? 0

	const shadowTexture = buildShadowTexture()
	const shadow = new THREE.Mesh(
		new THREE.PlaneGeometry(2.6, 2.6),
		new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
	)
	shadow.rotation.x = -Math.PI / 2
	shadow.position.y = -2.365
	form.add(shadow)
	form.position.y = 0.25

	// State
	let progress = 0
	let intro = reducedMotion ? 1 : 0 // ribbon draw-in on first load
	const pointer = new THREE.Vector2()
	const smoothPointer = new THREE.Vector2()
	let idleAngle = 0
	let frame = 0
	let running = false
	let last = performance.now()

	const ease = (t: number) => 1 - Math.pow(1 - t, 3)

	const render = (now: number) => {
		const dt = Math.min(0.05, (now - last) / 1000)
		last = now
		if (!reducedMotion) {
			intro = Math.min(1, intro + dt / 2.4)
			idleAngle += dt * 0.18 * (1 - progress * 0.8)
		}
		smoothPointer.lerp(pointer, 0.06)

		// Ribbon: draws in during the intro, then unwraps as the visitor scrolls.
		const wrapped = ease(intro) * (1 - progress * 0.82)
		const drawCount = Math.floor((ribbonIndexCount / 3) * wrapped) * 3
		ribbonGeometry.setDrawRange(0, drawCount)

		form.rotation.y = idleAngle + progress * THREE.MathUtils.degToRad(220) + smoothPointer.x * 0.25
		camera.position.z = THREE.MathUtils.lerp(view.distance, view.closeUp, ease(progress))
		camera.position.y = THREE.MathUtils.lerp(0.25, 0.75, progress) + smoothPointer.y * 0.15
		camera.lookAt(0, THREE.MathUtils.lerp(view.lookY, 0.75, progress), 0)
		renderer.render(scene, camera)
	}

	const loop = (now: number) => {
		render(now)
		if (running) frame = requestAnimationFrame(loop)
	}

	const resize = () => {
		const { clientWidth: w, clientHeight: h } = canvas
		if (!w || !h) return
		renderer.setSize(w, h, false)
		camera.aspect = w / h
		// Keep the whole form in frame on tall phone screens.
		camera.fov = !view.fixedFov && w / h < 0.8 ? 42 : 30
		camera.updateProjectionMatrix()
		if (!running) render(performance.now())
	}

	return {
		setProgress: (p) => {
			progress = THREE.MathUtils.clamp(p, 0, 1)
			if (!running) render(performance.now())
		},
		setPointer: (x, y) => pointer.set(x, y),
		start: () => {
			if (running || reducedMotion) {
				render(performance.now())
				return
			}
			running = true
			last = performance.now()
			frame = requestAnimationFrame(loop)
		},
		stop: () => {
			running = false
			cancelAnimationFrame(frame)
		},
		resize,
		dispose: () => {
			running = false
			cancelAnimationFrame(frame)
			scene.traverse((object) => {
				if (object instanceof THREE.Mesh) {
					object.geometry.dispose()
					const materials = Array.isArray(object.material) ? object.material : [object.material]
					materials.forEach((m) => m.dispose())
				}
			})
			shadowTexture.dispose()
			renderer.dispose()
		},
	}
}

export const webglAvailable = () => {
	try {
		const canvas = document.createElement("canvas")
		return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"))
	} catch {
		return false
	}
}
