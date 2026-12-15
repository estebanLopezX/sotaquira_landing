import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { EmbeddedTextures } from './EmbeddedTextures';
import { CameraPath } from './CameraPath';
import { skyState, createSkyMaterial, applySky, bogotaDate, bogotaClock } from './SkyClock';

/**
 * Escena 3D de la plaza (Corceles de la Libertad e iglesia).
 *
 * Clase imperativa, sin React: la sección solo le pasa el progreso del scroll (0–1) y le dice cuándo
 * dibujar. Así React no se vuelve a renderizar por fotograma.
 *
 * Realismo: sombras suaves del sol bajo, reflejos del cielo en el bronce (mapa de entorno), oclusión
 * ambiental GTAO en las juntas y bajo los caballos, filtrado anisótropo en el adoquín y la teja.
 * Rendimiento: las sombras se calculan una vez (la escena y el sol no se mueven), la oclusión solo en
 * equipos que la aguantan y la calidad baja sola si los fotogramas tardan demasiado.
 */
// Banderas (v14): cada tela tiene u = 0 en el asta. El sombreador de vértices rehace la tela desde
// su uv con una onda que crece hacia el extremo libre; el mismo viento para las tres con una fase
// por bandera (extras del nodo). t = 0 es la pose guardada en el GLB, la que ve movimiento reducido.
const flagTime = { value: 0 };
function wireFlag(mesh, data) {
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  // La compresión (cuantización) mueve escala y desplazamiento al nodo; la tela se rehace en el
  // espacio del grupo de la bandera, así que el nodo vuelve a la identidad.
  mesh.position.set(0, 0, 0);
  mesh.quaternion.identity();
  mesh.scale.set(1, 1, 1);
  const material = mesh.material;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFlagTime = flagTime;
    shader.uniforms.uFlag = { value: new THREE.Vector3(data.phase || 0, data.length || 1.35, data.height || 0.9) };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
uniform float uFlagTime; uniform vec3 uFlag;
vec3 flagPoint(vec2 q, out vec3 n) {
  float u = q.x, v = q.y, ph = uFlag.x, L = uFlag.y, H = uFlag.z, t = uFlagTime;
  float k = 6.2831853 * 1.4;
  float a = .20 * pow(max(u, 1e-4), 1.4);
  float s1 = k * u - 2.6 * t + ph + .7 * v, s2 = 2.3 * k * u - 4.1 * t + 1.7 * ph;
  float w = sin(s1) + .35 * sin(s2);
  float dndu = .28 * pow(max(u, 1e-4), .4) * w + a * (k * cos(s1) + .805 * k * cos(s2));
  n = normalize(vec3(-H * dndu, L * H, .7 * L * a * cos(s1)));
  return vec3(u * L - .04 * u * u, a * w, -v * H - .05 * u * u * (1. - v));
}`)
      .replace('#include <beginnormal_vertex>', 'vec3 flagNormal; vec3 flagPos = flagPoint(uv, flagNormal);\nvec3 objectNormal = flagNormal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = flagPos;');
  };
  material.needsUpdate = true;
}

// Materiales que comparten plano con otra pieza que debe verse encima (medido en el GLB v14:
// vanos/vidrios de la iglesia y la Alcaldía, bordillo de la Calle 6, molduras, piezas de los Corceles).
const DEPTH_PUSH = [
  [/^Interior de los vanos/, 1],
  [/^Calzada de adoquín/, 1],
  [/^Molduras encaladas/, 1],
  [/^Chapas de bronce ensambladas/, 2],
  [/^Bronce de crines/, 1],
  [/^Pátina de bronce café oscuro/, 1],
  [/^Bronce envejecido$/, 2],
];

// Tamaño real de cada textura (m por repetición). Las mallas del GLB tienen densidades UV distintas
// (la nave de la iglesia tiene la mitad que las casas), así que la repetición se calcula por malla.
const TEXTURE_METERS = {
  'Calzada de adoquín gris (PBR)': 2.5,     // Poly Haven · Cobblestone Pavement (CC0)
  'Tejas de barro': 2.5,                    // Poly Haven · Clay Roof Tiles 02 (CC0)
  roof_sienna: 2.5, roof_garnet: 2.5, roof_ochre: 2.5,
};
const TEXTURE_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'];

/** UV por metro (mediana) de una malla, en el espacio del mundo. */
function uvDensity(mesh) {
  const { position, uv } = mesh.geometry.attributes;
  const index = mesh.geometry.index;
  if (!uv) return 0;
  const scale = mesh.getWorldScale(new THREE.Vector3());
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const samples = [];
  const count = index ? index.count : position.count;
  const step = 3 * Math.max(1, Math.floor(count / 3 / 400));
  for (let i = 0; i + 1 < count; i += step) {
    const i0 = index ? index.getX(i) : i;
    const i1 = index ? index.getX(i + 1) : i + 1;
    const meters = a.fromBufferAttribute(position, i0).sub(b.fromBufferAttribute(position, i1)).multiply(scale).length();
    if (meters < 0.05) continue;
    samples.push(Math.hypot(uv.getX(i0) - uv.getX(i1), uv.getY(i0) - uv.getY(i1)) / meters);
  }
  samples.sort((x, y) => x - y);
  return samples[samples.length >> 1] || 0;
}

function scaleTextures(meshes) {
  const clones = new Map();
  for (const mesh of meshes) {
    const density = uvDensity(mesh);
    if (!density) continue;
    const repeat = Math.round(100 / (TEXTURE_METERS[mesh.material.name] * density)) / 100;
    const key = `${mesh.material.uuid}:${repeat}`;
    let material = clones.get(key);
    if (!material) {
      material = mesh.material.clone();
      for (const slot of TEXTURE_SLOTS) {
        if (!material[slot]) continue;
        material[slot] = material[slot].clone();
        material[slot].repeat.set(repeat, repeat);
        material[slot].offset.set(0, 0);
      }
      clones.set(key, material);
    }
    mesh.material = material;
  }
}

// Ajustes de luz de los Corceles de la Libertad (v19).
const HORSE_ENV_GROUND = '#b98466';                       // ladrillo de la plaza al atardecer, visto en el reflejo
const HORSE_METAL = { body: 0.84, parts: 0.88, env: 1.3 };
const FILL = { intensity: 42, distance: 9, height: 3.2, shadeBias: 0.8 };
const _center = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _shade = new THREE.Vector3();
const _side = new THREE.Vector3();
const _moonFallback = new THREE.Vector3(-0.35, 0.8, 0.45).normalize(); // luz de luna cuando la luna no ha salido

export default class PlazaScene {
  constructor(canvas, { reducedMotion = false, onOverlay } = {}) {
    this.canvas = canvas;
    this.reducedMotion = reducedMotion;
    this.onOverlay = onOverlay;
    this.state = { p: 0, smoothP: 0, yaw: 0, pitch: 0, yawTarget: 0, pitchTarget: 0 };
    this.time = 0;
    this.running = false;
    this.disposed = false;
    this.quality = PlazaScene.pickQuality();

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // La plaza y el sol están quietos: el mapa de sombras se calcula una sola vez (ahorra un pase de 3 M de vértices por fotograma).
    renderer.shadowMap.autoUpdate = false;
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#3a5a7a');
    this.camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.5, 400);
    this.path = new CameraPath();
    this.farMaterials = [];
    this.glowMaterials = [];
    this.horseMaterials = [];
    this.lightDir = new THREE.Vector3(0.6, 0.4, 0.6).normalize();
    this.lastLightDir = new THREE.Vector3();
    this.sunColor = new THREE.Color('#ffc890');
    this.sunBase = 3.1;
    this.baseExposure = 1;
    this.nightFill = 0;
    this.idle = 0;
    this.clock = PlazaScene.createClock();
    this.clockCheck = 30;
    this.#setupLights();
    this.#exposeClock();
  }

  /** Calidad inicial según el equipo; luego se ajusta con el tiempo real de cada fotograma. */
  static pickQuality() {
    const small = window.matchMedia('(max-width: 760px)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 8;
    const forced = new URLSearchParams(location.search).get('calidad'); // ?calidad=alta|baja para pruebas
    if (forced) return PlazaScene.qualityFor(forced !== 'baja');
    const saved = sessionStorage.getItem('sotaquira:calidad-3d');
    const low = saved === 'baja' || small || coarse || cores <= 4 || memory <= 4;
    return PlazaScene.qualityFor(!low);
  }

  static qualityFor(high) {
    return {
      post: high,                                   // oclusión ambiental (GTAO)
      shadowSize: high ? 4096 : 2048,
      maxRatio: high ? 2 : 1.5,
      textureMax: high ? 4096 : 1024,               // en celulares las texturas de 2K se suben a 1K (¼ de memoria)
    };
  }

  #setupLights() {
    const { scene } = this;
    // Sol bajo de atardecer, relleno frío del cielo y un contraluz cálido para leer el metal.
    this.sun = new THREE.DirectionalLight('#ffc890', 3.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(this.quality.shadowSize, this.quality.shadowSize);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.radius = 3;
    Object.assign(this.sun.shadow.camera, { left: -33, right: 33, top: 33, bottom: -33, near: 1, far: 120 });
    this.sky = new THREE.HemisphereLight('#8eaee0', '#6e4a3a', 0.95);
    this.fill = new THREE.DirectionalLight('#a9bde6', 0.8);
    this.rim = new THREE.DirectionalLight('#f4b8a0', 0.55);
    scene.add(this.sun, this.sun.target, this.sky, this.fill, this.fill.target, this.rim, this.rim.target);
    // Relleno de los Corceles: foco suave y corto que solo alcanza el monumento. Se coloca en el lado
    // que el sol no toca, pero inclinado hacia la cámara, así que al girar sigue aclarando lo que se ve.
    this.monumentFill = new THREE.SpotLight('#ffd8b4', 0, 15, 0.42, 1, 1.4);
    this.monumentFill.castShadow = false;
    scene.add(this.monumentFill, this.monumentFill.target);
    // Noche: luz cálida de los faroles sobre la fachada de la iglesia (sin sombras, apagada de día).
    this.facadeLight = new THREE.SpotLight('#ffc98a', 0, 52, 0.5, 1, 1.2);
    this.facadeLight.position.set(10, 12, 4);
    this.facadeLight.target.position.set(10.5, 6, -20.5);
    scene.add(this.facadeLight, this.facadeLight.target);
  }

  async parse(buffer) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    // Va primero: si no, la extensión WebP integrada de GLTFLoader decodifica antes y no hay reducción.
    loader.pluginCallbacks.unshift((parser) => new EmbeddedTextures(parser, { maxSize: this.quality.textureMax }));
    const gltf = await loader.parseAsync(buffer, '');
    this.#prepare(gltf);
    this.#placeSun();
    this.resize();
    this.renderer.compile(this.scene, this.camera);
    this.renderer.shadowMap.needsUpdate = true;
  }

  #prepare(gltf) {
    const model = gltf.scene;
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    let skyMesh = null;
    const horseMeshes = [];
    const scaled = [];
    const tileRibs = [];
    let tileMaterial = null;
    this.scene.add(model);
    model.traverse((node) => {
      if (node.isLight) node.visible = false;
      if (node.isCamera) this.path.addKeyframe(node);
      if (!node.isMesh) return;
      if (node.material?.name === 'Tejas de barro') tileMaterial = node.material;
      const name = `${node.name} ${node.parent?.name || ''}`.replace(/_/g, ' ').toLowerCase();
      const isSky = name.includes('cielo');
      const isFar = name.includes('ladera') || name.includes('valle') || name.includes('montañ');
      const isDecal = name.includes('sombra de contacto');
      node.castShadow = !isSky && !isFar && !isDecal && !name.includes('pavimento');
      node.receiveShadow = !isSky && !isDecal;
      const material = node.material;
      if (isSky) {
        // El cielo pintado se reemplaza por uno que cambia con la hora; sus nubes se conservan.
        node.material = createSkyMaterial(material.map);
        material.dispose();
        node.renderOrder = -1;
        node.frustumCulled = false;
        skyMesh = node;
      }
      if (isFar && material?.isMeshBasicMaterial) this.farMaterials.push([material, material.color.clone()]);
      // De noche: vanos con luz cálida de interior y lentes de los faroles encendidas.
      if (material && /^(Interior de los vanos|Lente del reflector)/.test(material.name) && !this.glowMaterials.includes(material)) {
        material.emissive = new THREE.Color(/^Lente/.test(material.name) ? '#ffd9a0' : '#ffb46a');
        material.emissiveIntensity = 0;
        this.glowMaterials.push(material);
      }
      // Parpadeo: piezas que comparten plano con otra (vanos tras el vidrio, la calzada bajo el andén,
      // chapas bajo bridas y tubos) se empujan un poco hacia atrás en profundidad, así gana siempre la
      // que va encima. Solo cambia el desempate del z-buffer; la geometría no se mueve.
      const pushBack = material && !isDecal && DEPTH_PUSH.find(([re]) => re.test(material.name))?.[1];
      if (pushBack) Object.assign(material, { polygonOffset: true, polygonOffsetFactor: pushBack, polygonOffsetUnits: pushBack * 2 });
      if (isDecal) {
        Object.assign(material, { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
        node.renderOrder = 2;
      }
      // Filtrado anisótropo: el adoquín, el ladrillo y la teja siguen nítidos en ángulos rasantes.
      for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) {
        if (material?.[key]) material[key].anisotropy = maxAniso;
      }
      // La figura alada se separa del atardecer: algo más de relleno del cielo en su bronce.
      if (/(figura|alada)/.test(name) && material?.metalness > 0.5) material.envMapIntensity = 1.45;
      if (node.parent?.userData?.flag) wireFlag(node, node.parent.userData);
      if (/corcel/.test(name) && material?.metalness > 0.5) horseMeshes.push(node);
      if (material && /^roof_/.test(material.name)) tileRibs.push(node);
      if (material && TEXTURE_METERS[material.name]) scaled.push(node);
    });
    // Reflejos del cielo en el bronce: el domo se prefiltra como mapa de entorno (se rehace al cambiar la hora).
    if (skyMesh) {
      this.skyMesh = skyMesh;
      const envScene = new THREE.Scene();
      const dome = skyMesh.clone();             // comparte el material: los uniformes de la hora valen para los dos
      dome.applyMatrix4(skyMesh.matrixWorld);
      envScene.add(dome);
      const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 32), new THREE.MeshBasicMaterial({ color: '#6b4636' }));
      ground.rotation.x = -Math.PI / 2;
      envScene.add(ground);
      this.env = { scene: envScene, ground, pmrem: new THREE.PMREMGenerator(this.renderer) };
    }
    this.#tuneHorses(horseMeshes);
    // Las hileras de teja (roof_sienna, roof_garnet, roof_ochre) eran color liso: reciben la misma
    // textura de teja, teñida con su color, para que todas las cubiertas compartan el material PBR.
    if (tileMaterial) {
      const tinted = new Map();
      for (const mesh of tileRibs) {
        let material = tinted.get(mesh.material);
        if (!material) {
          material = tileMaterial.clone();
          material.name = mesh.material.name;
          material.color.copy(mesh.material.color).lerp(new THREE.Color(1, 1, 1), 0.35);
          tinted.set(mesh.material, material);
        }
        mesh.material = material;
        scaled.push(mesh);
      }
    }
    scaleTextures(scaled);
    // Perspectiva aérea: las montañas lejanas se azulan como en las fotos del valle.
    this.scene.fog = new THREE.Fog('#9fb0c8', 110, 360);
    this.path.build();
    this.#applyTime(this.clock.date(), true);
  }

  // ---------- Hora del día ----------
  /*
   * Reloj del cielo. Por defecto sigue la hora real de Bogotá y se revisa cada 30 s. Para pruebas:
   *   ?hora=06:15 | 12:00 | 17:40 | 21:00   fija una hora de Bogotá
   *   ?hora=ciclo                            un día entero en 48 s
   *   window.sotaquiraCielo.hora('19:30') · .ciclo() · .real()   desde la consola, con la escena abierta
   */
  static createClock() {
    const param = new URLSearchParams(location.search).get('hora');
    return {
      mode: param === 'ciclo' ? 'ciclo' : param ? 'fija' : 'real',
      fixed: param && param !== 'ciclo' ? bogotaDate(param) : null,
      cycleStart: performance.now(),
      cycleBase: bogotaDate('00:00'),
      date() {
        if (this.mode === 'fija') return this.fixed;
        if (this.mode === 'ciclo') return new Date(this.cycleBase.getTime() + ((performance.now() - this.cycleStart) / 48000 % 1) * 864e5);
        return new Date();
      },
    };
  }

  #exposeClock() {
    const scene = this;
    window.sotaquiraCielo = {
      hora(hhmm) { Object.assign(scene.clock, { mode: 'fija', fixed: bogotaDate(hhmm) }); scene.#applyTime(scene.clock.date(), true); scene.renderOnce(); return scene.skyNow(); },
      ciclo() { Object.assign(scene.clock, { mode: 'ciclo', cycleStart: performance.now() }); return 'ciclo de 48 s'; },
      real() { scene.clock.mode = 'real'; scene.#applyTime(scene.clock.date(), true); scene.renderOnce(); return scene.skyNow(); },
      estado: () => scene.skyNow(),
    };
  }

  skyNow() {
    const s = this.skyStateNow;
    return s && { hora: bogotaClock(s.date), franja: s.band, alturaSol: +s.sunAltitude.toFixed(1) };
  }

  /** Aplica cielo, luces, niebla y exposición para una fecha. `force` rehace reflejos y sombras. */
  #applyTime(date, force = false) {
    const s = skyState(date, this.skyStateNow || undefined);
    this.skyStateNow = s;
    const c = s.colors;
    if (this.skyMesh) applySky(this.skyMesh.material, s);
    // Luz principal: el sol de día; la luna (azulada y tenue) de noche.
    const night = s.night;
    const useMoon = s.sunAltitude < -2;
    const dir = useMoon ? (s.moonUp > 0.05 ? s.moonDir : _moonFallback) : s.sunDir;
    this.lightDir.copy(dir);
    if (this.lightDir.y < 0.12) this.lightDir.setY(0.12).normalize(); // sol rasante: sombras largas pero dentro del mapa
    this.sunColor.copy(c.sun);
    this.sunBase = s.sunI;
    if (useMoon) {
      this.sunColor.set('#a9bde8');
      this.sunBase = 0.18 + 0.5 * s.moonPhase * Math.min(1, s.moonUp * 3) * night;
    }
    this.sun.color.copy(this.sunColor);
    this.sky.color.copy(c.sky);
    this.sky.groundColor.copy(c.ground);
    this.sky.intensity = s.hemi;
    this.fill.color.copy(c.sky);
    this.fill.intensity = 0.8 * (1 - night * 0.6);
    this.rim.color.copy(c.glow);
    this.rim.intensity = 0.55 * (1 - night * 0.7);
    this.scene.fog.color.copy(c.fog);
    this.baseExposure = s.exposure;
    for (const [material, color] of this.farMaterials) material.color.copy(color).multiply(c.far).multiplyScalar(s.farI);
    // Acentos cálidos de la noche: iglesia, monumento y faroles.
    this.facadeLight.intensity = 110 * night;
    this.facadeLight.visible = night > 0.01; // de día no entra en los sombreadores
    this.nightFill = night;
    for (const m of this.glowMaterials) m.emissiveIntensity = (/^Lente/.test(m.name) ? 3 : 0.55) * night;
    // Reflejos y sombras solo cuando la luz cambió de verdad (no en cada revisión del reloj).
    const moved = this.lastLightDir.angleTo(this.lightDir) > 0.008;
    const recolor = Math.abs((this.lastEnvAltitude ?? 999) - s.sunAltitude) > 1.5;
    if (force || recolor) this.#buildEnvironment(s);
    if (force || moved) { this.#placeSun(); this.lastLightDir.copy(this.lightDir); this.renderer.shadowMap.needsUpdate = true; }
  }

  #buildEnvironment(s) {
    if (!this.env) return;
    const { scene, ground, pmrem } = this.env;
    this.lastEnvAltitude = s.sunAltitude;
    ground.material.color.copy(s.colors.ground).multiplyScalar(0.9);
    const env = pmrem.fromScene(scene, 0.02).texture;
    // Los Corceles reflejan su propio entorno: el mismo cielo, pero con el suelo de ladrillo iluminado
    // de la plaza en lugar del marrón oscuro. Así el costado en sombra del metal refleja algo cálido.
    ground.material.color.set(HORSE_ENV_GROUND).lerp(s.colors.ground, s.night * 0.7);
    const horseEnv = pmrem.fromScene(scene, 0.04).texture;
    this.scene.environment?.dispose();
    this.horseEnv?.dispose();
    this.scene.environment = env;
    this.scene.environmentIntensity = 0.9 * (1 - s.night * 0.45);
    this.horseEnv = horseEnv;
    for (const m of this.horseMaterials) m.envMap = horseEnv;
  }

  /*
   * Metal de los Corceles: las chapas eran metal puro (metalness 1), que no recibe luz difusa y en la
   * sombra solo refleja el suelo oscuro. Se les da una pequeña parte difusa (pátina) y un mapa de
   * entorno propio; los materiales se clonan para no tocar la figura alada ni las bancas.
   */
  #tuneHorses(meshes) {
    const box = new THREE.Box3();
    const tuned = new Map();
    for (const mesh of meshes) {
      box.expandByObject(mesh);
      let material = tuned.get(mesh.material);
      if (!material) {
        material = mesh.material.clone();
        const body = /chapas/i.test(material.name);
        material.metalness = Math.min(material.metalness, body ? HORSE_METAL.body : HORSE_METAL.parts);
        material.envMapIntensity = HORSE_METAL.env;
        this.horseMaterials.push(material);
        tuned.set(mesh.material, material);
      }
      mesh.material = material;
    }
    this.horseBox = meshes.length ? box : null;
  }

  /** El relleno se queda entre el lado sin sol y la cámara, siempre por delante del monumento. */
  #aimMonumentFill() {
    const { monumentFill: light, horseBox, camera } = this;
    if (!horseBox) return;
    const center = horseBox.getCenter(_center);
    const toCamera = _dir.subVectors(camera.position, center).setY(0).normalize();
    const shade = _shade.subVectors(center, this.sun.position).setY(0).normalize();
    const side = _side.copy(shade).multiplyScalar(FILL.shadeBias).add(toCamera).normalize();
    light.position.copy(center).addScaledVector(side, FILL.distance);
    light.position.y = center.y + FILL.height;
    light.target.position.copy(center);
    light.target.updateMatrixWorld();
  }

  #placeSun() {
    const center = this.path.get('Recorrido · Corceles de cerca')?.target || new THREE.Vector3();
    // El frustum de sombras cubre el monumento y la iglesia al otro lado de la calle (≈29 m).
    const middle = center.clone().add(new THREE.Vector3(5, 0, -11));
    this.sun.position.copy(middle).addScaledVector(this.lightDir, 40); // dirección real del sol o la luna (SunCalc)
    this.sun.target.position.copy(middle);
    this.rim.position.set(center.x - 6, center.y + 9, center.z - 20);
    this.rim.target.position.copy(center);
    this.fill.position.set(center.x - 18, center.y + 6, center.z + 12);
    this.fill.target.position.copy(center);
    for (const light of [this.sun, this.rim, this.fill]) light.target.updateMatrixWorld();
  }

  /*
   * Oclusión ambiental (GTAO) sin EffectComposer: la escena se dibuja igual que siempre (con su
   * tono y el cielo intactos) y encima se multiplica la oclusión ya filtrada. Se calcula a la
   * resolución CSS (en pantallas 2x es un cuarto de los píxeles) para que cueste poco.
   */
  #setupAO(width, height) {
    if (!this.quality.post || this.gtao) return;
    const gtao = new GTAOPass(this.scene, this.camera, width, height);
    gtao.output = GTAOPass.OUTPUT.Off;
    // Radio en metros: oscurece juntas de la chapa, bajo las patas, aleros y peldaños sin ensuciar el cielo.
    gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1, samples: 12, distanceFallOff: 1 });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
    gtao.blendMaterial.uniforms.intensity.value = 0.9;
    gtao.blendMaterial.uniforms.tDiffuse.value = gtao.pdRenderTarget.texture;
    this.gtao = gtao;
  }

  #render() {
    const { renderer, scene, camera, gtao } = this;
    renderer.render(scene, camera);
    if (!gtao) return;
    gtao.render(renderer, null, null);
    gtao._renderPass(renderer, gtao.blendMaterial, null); // multiplica la oclusión sobre la imagen ya en pantalla
  }

  /** Baja la calidad si el equipo no sostiene ~45 fps (se recuerda durante la visita). */
  #watchPerformance(dt) {
    if (this.perfDone || this.reducedMotion) return;
    this.perf = this.perf || { frames: 0, total: 0 };
    if (this.perf.frames++ < 20) return; // los primeros fotogramas incluyen compilación y subida de texturas
    this.perf.total += dt;
    if (this.perf.frames < 110) return;
    const avg = this.perf.total / 90;
    this.perfDone = true;
    if (avg > 1 / 45 && this.gtao) {
      this.gtao.dispose();
      this.gtao = null;
      sessionStorage.setItem('sotaquira:calidad-3d', 'baja');
    } else if (avg > 1 / 30) {
      this.quality.maxRatio = 1;
      this.resize();
    }
  }

  // ---------- Interacción: arrastrar o flechas para rodear el foco actual ----------
  orbitBy(dYaw, dPitch) {
    const s = this.state;
    s.yawTarget = THREE.MathUtils.clamp(s.yawTarget + dYaw, -2.4, 2.4);
    s.pitchTarget = THREE.MathUtils.clamp(s.pitchTarget + dPitch, -0.12, 0.5);
  }

  orbitTo(yaw, pitch) {
    this.state.yawTarget = THREE.MathUtils.clamp(yaw, -2.4, 2.4);
    this.state.pitchTarget = THREE.MathUtils.clamp(pitch, -0.12, 0.5);
  }

  resetView() { this.orbitTo(0, 0); }

  setProgress(p) {
    this.state.p = p;
    if (this.reducedMotion) this.renderOnce();
  }

  // ---------- Bucle ----------
  resize() {
    const { canvas, renderer, camera } = this;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, this.quality.maxRatio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    this.path.setViewport(width, height);
    if (this.quality.post && !this.perfDone) this.#setupAO(width, height);
    this.gtao?.setSize(width, height);
    if (this.reducedMotion && this.ready) this.renderOnce();
  }

  /** Avanza la cámara y dibuja. `dt` en segundos. */
  frame(dt, force = false) {
    const { state, camera } = this;
    this.time += dt;
    flagTime.value = this.reducedMotion ? 0 : this.time;
    const k = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    const ko = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 6);
    state.smoothP += (state.p - state.smoothP) * k;
    state.yaw += (state.yawTarget - state.yaw) * ko;
    state.pitch += (state.pitchTarget - state.pitch) * ko;
    // Una deriva lenta mantiene viva la portada sin distraer.
    const breathe = this.reducedMotion ? 0 : Math.sin(this.time * 0.21) * 0.012 * (1 - state.smoothP * 0.6);
    this.path.apply(camera, state.smoothP, state.yaw + breathe, state.pitch);
    // Reloj del cielo: la hora real se revisa cada 30 s; el ciclo de prueba, en cada fotograma.
    this.clockCheck -= dt;
    if (this.clock.mode === 'ciclo' || this.clockCheck <= 0) {
      this.clockCheck = 30;
      this.#applyTime(this.clock.date());
    }
    if (this.skyMesh) this.skyMesh.material.uniforms.uTime.value = this.reducedMotion ? 0 : this.time;
    // La luz se calienta un poco al acercarnos al bronce.
    this.sun.intensity = this.sunBase * (1 + state.smoothP * 0.16);
    this.monumentFill.intensity = FILL.intensity * (0.85 + state.smoothP * 0.3) * (1 + this.nightFill * 0.8);
    this.#aimMonumentFill();
    this.renderer.toneMappingExposure = this.baseExposure + state.smoothP * 0.08;
    this.onOverlay?.(state.smoothP);
    // Quieta (sin scroll ni giro) la escena solo anima banderas y nubes: basta con 30 fps.
    const moving = Math.abs(state.p - state.smoothP) > 1e-4 || Math.abs(state.yawTarget - state.yaw) > 1e-4
      || Math.abs(state.pitchTarget - state.pitch) > 1e-4;
    this.idle = moving ? 0 : this.idle + dt;
    this.skipFrame = !force && this.idle > 1.5 && !this.skipFrame && dt < 1 / 40;
    if (this.skipFrame) return;
    this.#render();
    this.#watchPerformance(dt);
  }

  renderOnce() { if (this.ready && !this.disposed) this.frame(1 / 60, true); }

  dispose() {
    this.disposed = true;
    this.gtao?.dispose();
    this.scene.traverse((node) => {
      if (!node.isMesh) return;
      node.geometry?.dispose();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const m of materials) {
        for (const value of Object.values(m)) if (value?.isTexture) value.dispose();
        m.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.horseEnv?.dispose();
    this.env?.pmrem.dispose();
    if (window.sotaquiraCielo) delete window.sotaquiraCielo;
    this.renderer.dispose();
  }
}
