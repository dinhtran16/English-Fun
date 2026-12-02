/**
 * Builds the placeholder mascot public/models/mascot.glb (a round bird reading a book).
 * Run: node scripts/make-mascot.mjs
 * Materials named "Accent" are recolored by the app to the selected topic's color.
 * Animations: "Idle" (loops) and "Hop" (played once to celebrate).
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

// GLTFExporter reads Blobs with FileReader, which Node lacks.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => { this.result = buf; this.onloadend?.() })
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buf).toString('base64')}`
      this.onloadend?.()
    })
  }
}

const mat = (name, color, roughness = 0.55) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })
  m.name = name
  return m
}
const accent = mat('Accent', '#4f46e5')
const belly = mat('Belly', '#fff7e6')
const dark = mat('Eye', '#1f2333', 0.3)
const white = mat('Shine', '#ffffff', 0.2)
const beakMat = mat('Beak', '#f59e0b')
const pages = mat('Pages', '#ffffff', 0.8)
const cover = mat('Accent', '#4f46e5')
cover.name = 'Accent'

const mesh = (geo, m, name) => {
  const o = new THREE.Mesh(geo, m)
  o.name = name
  return o
}

const root = new THREE.Group()
root.name = 'Mascot'
const bird = new THREE.Group()
bird.name = 'Bird'
root.add(bird)

const body = mesh(new THREE.SphereGeometry(1, 32, 20), accent, 'Body')
body.scale.set(1, 1.05, 0.92)
bird.add(body)

const bellyMesh = mesh(new THREE.SphereGeometry(0.72, 28, 16), belly, 'Belly')
bellyMesh.scale.set(1, 1.05, 0.5)
bellyMesh.position.set(0, -0.18, 0.6)
bird.add(bellyMesh)

for (const side of [-1, 1]) {
  const eyeWhite = mesh(new THREE.SphereGeometry(0.27, 20, 12), white, side < 0 ? 'EyeWhiteL' : 'EyeWhiteR')
  eyeWhite.scale.set(1, 1.1, 0.6)
  eyeWhite.position.set(0.33 * side, 0.36, 0.78)
  bird.add(eyeWhite)
  const pupil = mesh(new THREE.SphereGeometry(0.14, 16, 10), dark, side < 0 ? 'PupilL' : 'PupilR')
  pupil.position.set(0.33 * side, 0.34, 0.93)
  bird.add(pupil)
  const shine = mesh(new THREE.SphereGeometry(0.045, 12, 8), white, side < 0 ? 'ShineL' : 'ShineR')
  shine.position.set(0.33 * side + 0.05, 0.4, 1.05)
  bird.add(shine)

  const wing = mesh(new THREE.SphereGeometry(0.42, 20, 12), accent, side < 0 ? 'WingL' : 'WingR')
  wing.scale.set(0.35, 0.8, 0.6)
  wing.position.set(0.95 * side, -0.1, 0.1)
  wing.rotation.z = 0.35 * side
  bird.add(wing)

  const foot = mesh(new THREE.SphereGeometry(0.17, 14, 8), beakMat, side < 0 ? 'FootL' : 'FootR')
  foot.scale.set(1.2, 0.45, 1.4)
  foot.position.set(0.35 * side, -1.02, 0.25)
  root.add(foot)
}

// Ear tufts
for (const side of [-1, 1]) {
  const tuft = mesh(new THREE.ConeGeometry(0.16, 0.42, 14), accent, side < 0 ? 'TuftL' : 'TuftR')
  tuft.position.set(0.45 * side, 0.98, 0)
  tuft.rotation.z = -0.45 * side
  bird.add(tuft)
}

const beak = mesh(new THREE.ConeGeometry(0.12, 0.28, 14), beakMat, 'Beak')
beak.rotation.x = Math.PI / 2 + 0.25
beak.position.set(0, 0.14, 0.98)
bird.add(beak)

// Open book held in front
const book = new THREE.Group()
book.name = 'Book'
book.position.set(0, -0.42, 1.0)
book.rotation.x = -0.55
for (const side of [-1, 1]) {
  const c = mesh(new THREE.BoxGeometry(0.62, 0.05, 0.78), cover, side < 0 ? 'CoverL' : 'CoverR')
  c.position.set(0.3 * side, 0, 0)
  c.rotation.z = -0.18 * side
  book.add(c)
  const p = mesh(new THREE.BoxGeometry(0.56, 0.06, 0.7), pages, side < 0 ? 'PagesL' : 'PagesR')
  p.position.set(0.29 * side, 0.045, 0)
  p.rotation.z = -0.18 * side
  book.add(p)
}
bird.add(book)

// Animations
const idle = new THREE.AnimationClip('Idle', 2.4, [
  new THREE.VectorKeyframeTrack('Bird.position', [0, 1.2, 2.4], [0, 0, 0, 0, 0.06, 0, 0, 0, 0]),
  new THREE.QuaternionKeyframeTrack('Bird.quaternion', [0, 1.2, 2.4], [
    ...new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.04)).toArray(),
    ...new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.04)).toArray(),
    ...new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.04)).toArray(),
  ]),
])
const q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)).toArray()
const hop = new THREE.AnimationClip('Hop', 0.9, [
  new THREE.VectorKeyframeTrack('Mascot.position', [0, 0.12, 0.4, 0.7, 0.9], [0, 0, 0, 0, -0.08, 0, 0, 0.7, 0, 0, -0.05, 0, 0, 0, 0]),
  new THREE.VectorKeyframeTrack('Mascot.scale', [0, 0.12, 0.4, 0.7, 0.9], [1, 1, 1, 1.08, 0.9, 1.08, 0.95, 1.08, 0.95, 1.06, 0.92, 1.06, 1, 1, 1]),
  // One full turn in the air, in thirds so each step interpolates the right way round.
  new THREE.QuaternionKeyframeTrack('Mascot.quaternion', [0, 0.12, 0.31, 0.5, 0.7, 0.9], [...q(0, 0, 0), ...q(0, 0, 0), ...q(0, (2 * Math.PI) / 3, 0), ...q(0, (4 * Math.PI) / 3, 0), ...q(0, 0, 0), ...q(0, 0, 0)]),
  new THREE.QuaternionKeyframeTrack('WingL.quaternion', [0, 0.25, 0.45, 0.65, 0.9], [...q(0, 0, -0.35), ...q(0, 0, -1.1), ...q(0, 0, -0.35), ...q(0, 0, -1.1), ...q(0, 0, -0.35)]),
  new THREE.QuaternionKeyframeTrack('WingR.quaternion', [0, 0.25, 0.45, 0.65, 0.9], [...q(0, 0, 0.35), ...q(0, 0, 1.1), ...q(0, 0, 0.35), ...q(0, 0, 1.1), ...q(0, 0, 0.35)]),
])

const scene = new THREE.Scene()
scene.add(root)
new GLTFExporter().parse(
  scene,
  (glb) => {
    mkdirSync('public/models', { recursive: true })
    writeFileSync('public/models/mascot.glb', Buffer.from(glb))
    console.log('wrote public/models/mascot.glb', glb.byteLength, 'bytes')
  },
  (err) => { console.error(err); process.exit(1) },
  { binary: true, animations: [idle, hop] },
)
