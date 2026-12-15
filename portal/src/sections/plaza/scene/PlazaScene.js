import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { EmbeddedTextures } from './EmbeddedTextures';
import { CameraPath } from './CameraPath';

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

// Ajustes de luz de los Corceles de la Libertad (v19).
const HORSE_ENV_GROUND = '#b98466';                       // ladrillo de la plaza al atardecer, visto en el reflejo
const HORSE_METAL = { body: 0.84, parts: 0.88, env: 1.3 };
const FILL = { intensity: 42, distance: 9, height: 3.2, shadeBias: 0.8 };
const _center = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _shade = new THREE.Vector3();
const _side = new THREE.Vector3();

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
    this.camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.2, 400);
    this.path = new CameraPath();
    this.#setupLights();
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
  }

  async parse(buffer) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    loader.register((parser) => new EmbeddedTextures(parser));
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
    this.scene.add(model);
    model.traverse((node) => {
      if (node.isLight) node.visible = false;
      if (node.isCamera) this.path.addKeyframe(node);
      if (!node.isMesh) return;
      const name = `${node.name} ${node.parent?.name || ''}`.replace(/_/g, ' ').toLowerCase();
      const isSky = name.includes('cielo');
      const isFar = name.includes('ladera') || name.includes('valle') || name.includes('montañ');
      const isDecal = name.includes('sombra de contacto');
      node.castShadow = !isSky && !isFar && !isDecal && !name.includes('pavimento');
      node.receiveShadow = !isSky && !isDecal;
      const material = node.material;
      if (isSky) {
        Object.assign(material, { fog: false, toneMapped: false, depthWrite: false });
        node.renderOrder = -1;
        skyMesh = node;
      }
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
    });
    // Reflejos cálidos del atardecer en el bronce: el domo del cielo se prefiltra como mapa de entorno.
    if (skyMesh) {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const envScene = new THREE.Scene();
      const dome = skyMesh.clone();
      dome.material = skyMesh.material.clone();
      dome.applyMatrix4(skyMesh.matrixWorld);
      envScene.add(dome);
      const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 32), new THREE.MeshBasicMaterial({ color: '#6b4636' }));
      ground.rotation.x = -Math.PI / 2;
      envScene.add(ground);
      this.scene.environment = pmrem.fromScene(envScene, 0.02).texture;
      this.scene.environmentIntensity = 0.9;
      // Los Corceles reflejan su propio entorno: el mismo cielo, pero con el suelo de ladrillo iluminado
      // de la plaza en lugar del marrón oscuro. Así el costado en sombra del metal refleja algo cálido y
      // se leen cabeza, torso y patas sin aplanar el brillo del lado del sol.
      ground.material.color.set(HORSE_ENV_GROUND);
      this.horseEnv = pmrem.fromScene(envScene, 0.04).texture;
      pmrem.dispose();
    }
    this.#tuneHorses(horseMeshes);
    // Perspectiva aérea: las montañas lejanas se azulan como en las fotos del valle.
    this.scene.fog = new THREE.Fog('#9fb0c8', 110, 360);
    this.path.build();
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
        if (this.horseEnv) material.envMap = this.horseEnv;
        material.envMapIntensity = HORSE_METAL.env;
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
    this.sun.position.set(middle.x + 16, middle.y + 10.5, middle.z + 12); // v12: same azimuth as the sky glow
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
  frame(dt) {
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
    // El sol de la tarde se calienta al acercarnos al bronce.
    this.sun.intensity = 3.1 + state.smoothP * 0.5;
    this.monumentFill.intensity = FILL.intensity * (0.85 + state.smoothP * 0.3);
    this.#aimMonumentFill();
    this.renderer.toneMappingExposure = 1.0 + state.smoothP * 0.08;
    this.onOverlay?.(state.smoothP);
    this.#render();
    this.#watchPerformance(dt);
  }

  renderOnce() { if (this.ready && !this.disposed) this.frame(1 / 60); }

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
    this.renderer.dispose();
  }
}
