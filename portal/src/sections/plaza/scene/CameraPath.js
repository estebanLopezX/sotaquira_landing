import * as THREE from 'three';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const PORTRAIT = 0.9;

/**
 * Recorrido de cámara definido por las cámaras con nombre que trae el GLB
 * ("Portada · vista inicial", "Recorrido · …"). El scroll (0–1) se interpola con Catmull-Rom.
 */
export class CameraPath {
  constructor() {
    this.keyframes = {};
    this.path = [];
    this.aspect = 16 / 9;
    this.portrait = false;
    this.position = new THREE.Vector3();
    this.target = new THREE.Vector3();
    this.offset = new THREE.Vector3();
  }

  addKeyframe(node) {
    node.updateWorldMatrix(true, false);
    const position = new THREE.Vector3().setFromMatrixPosition(node.matrixWorld);
    const forward = new THREE.Vector3(0, 0, -1).transformDirection(node.matrixWorld);
    const distance = node.userData.targetDistance || 20;
    const target = position.clone().addScaledVector(forward, distance);
    const s = node.userData.subject;
    // El GLB es Z-arriba en sus extras: se convierte a Y-arriba de three.js.
    const subject = s ? new THREE.Vector3(s[0], s[2], -s[1]) : null;
    this.keyframes[node.name.replace(/_/g, ' ')] = { position, target, fov: node.fov, subject };
  }

  get(name) { return this.keyframes[name]; }

  setViewport(width, height) {
    this.aspect = width / height;
    const portrait = this.aspect < PORTRAIT;
    if (portrait !== this.portrait) { this.portrait = portrait; this.build(); }
  }

  build() {
    const k = (name) => this.keyframes[name];
    const portrait = this.portrait;
    const steps = [
      [0, portrait ? k('Portada · móvil') : k('Portada · vista inicial')],
      [0.42, portrait ? k('Recorrido · móvil acercamiento') : k('Recorrido · acercamiento')],
      [0.75, k('Recorrido · Corceles de cerca')],
      [1, k('Recorrido · detalle de las bridas')],
    ].filter(([, pose]) => pose);
    this.path = steps.map(([at, pose]) => {
      if (portrait && pose.subject) {
        // Vertical: el sujeto un poco por encima del centro (las fichas van abajo) y lente más abierta.
        const fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(pose.fov) / 2) * (16 / 9) / this.aspect * 0.62));
        const target = pose.subject.clone();
        target.y -= 0.07 * pose.position.distanceTo(pose.subject);
        return { at, pose: { ...pose, target, fov } };
      }
      return { at, pose };
    });
  }

  #catmull(i, t, out, key) {
    const pts = this.path;
    const p0 = pts[Math.max(0, i - 1)].pose[key];
    const p1 = pts[i].pose[key];
    const p2 = pts[Math.min(pts.length - 1, i + 1)].pose[key];
    const p3 = pts[Math.min(pts.length - 1, i + 2)].pose[key];
    const t2 = t * t;
    const t3 = t2 * t;
    for (const axis of ['x', 'y', 'z']) {
      out[axis] = 0.5 * ((2 * p1[axis]) + (-p0[axis] + p2[axis]) * t + (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t2
        + (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * t3);
    }
    return out;
  }

  #sample(p) {
    const pts = this.path;
    let i = 0;
    while (i < pts.length - 2 && p > pts[i + 1].at) i++;
    const a = pts[i];
    const b = pts[Math.min(i + 1, pts.length - 1)];
    const local = b === a ? 0 : ease(THREE.MathUtils.clamp((p - a.at) / (b.at - a.at), 0, 1));
    this.#catmull(i, local, this.position, 'position');
    this.#catmull(i, local, this.target, 'target');
    return a.pose.fov + (b.pose.fov - a.pose.fov) * local;
  }

  /** Coloca la cámara en el punto `p` del recorrido, girada `yaw`/`pitch` alrededor del foco. */
  apply(camera, p, yaw, pitch) {
    if (!this.path.length) return;
    const fov = this.#sample(p);
    const { offset, target } = this;
    offset.subVectors(this.position, target);
    const radius = offset.length();
    const theta = Math.atan2(offset.x, offset.z) + yaw;
    const phi = THREE.MathUtils.clamp(Math.acos(THREE.MathUtils.clamp(offset.y / radius, -1, 1)) - pitch, 0.25, 1.62);
    offset.set(radius * Math.sin(phi) * Math.sin(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.cos(theta));
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    // En pantallas más angostas que 16:9 se conserva el encuadre horizontal.
    camera.fov = this.aspect < 16 / 9 && !this.portrait
      ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * (16 / 9) / this.aspect))
      : fov;
    camera.updateProjectionMatrix();
  }
}
