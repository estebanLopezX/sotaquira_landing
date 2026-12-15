import * as THREE from 'three';
import SunCalc from 'suncalc';

/**
 * Hora de Sotaquirá → cielo, luces y ambiente de la plaza.
 *
 * La posición del sol y de la luna sale de SunCalc para la Plaza Principal (5.76549, -73.24783).
 * Todo lo demás (colores del cielo, de las nubes, de la luz y la exposición) depende de la altura
 * del sol, así que mañana y tarde comparten franjas y el paso entre ellas es continuo:
 *   noche (< −10°) → crepúsculo (−4°) → hora dorada (4°) → mañana/tarde (14°) → día (≥ 28°).
 *
 * Orientación del modelo: +x = oriente (la «Calle 8 hacia el oriente» está en +x), −z = norte.
 * Si el modelo se girara, basta con cambiar NORTH_YAW.
 */
export const PLAZA = { lat: 5.76549, lon: -73.24783 };
export const TIME_ZONE = 'America/Bogota';
const UTC_OFFSET_H = -5; // Colombia no tiene horario de verano.
const NORTH_YAW = 0;     // giro (rad) del norte respecto a −z, por si se corrige la orientación.

/** Fecha real para una hora de Bogotá («19:30») en el día de `base`. */
export function bogotaDate(hhmm, base = new Date()) {
  const [h, m = 0] = String(hhmm).split(':').map(Number);
  const local = new Date(base.getTime() + UTC_OFFSET_H * 3600e3);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), h - UTC_OFFSET_H, m));
}

/** Hora de Bogotá como texto, para la consola y las pruebas. */
export const bogotaClock = (date) => date.toLocaleTimeString('es-CO', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' });

/** Dirección (unitaria, hacia el astro) en coordenadas de la escena. */
function direction(azimuth, altitude, out = new THREE.Vector3()) {
  const bearing = azimuth + Math.PI + NORTH_YAW; // SunCalc mide desde el sur hacia el oeste.
  const c = Math.cos(altitude);
  return out.set(Math.sin(bearing) * c, Math.sin(altitude), -Math.cos(bearing) * c);
}

// Franjas clave por altura del sol (grados). Colores en sRGB; se interpolan en lineal.
const KEYS = [
  {
    h: -14, // noche cerrada: azul profundo, luna y estrellas
    zenith: '#040a1f', horizon: '#11234b', glow: '#1b2c55', cloud: '#26365a', cloudLight: 0.35,
    sun: '#ffb070', sunI: 0, sky: '#5a74b8', ground: '#3a2c22', hemi: 0.62, exposure: 1.25,
    far: '#1a2540', farI: 0.32, stars: 1, night: 1, fog: '#16233f',
  },
  {
    h: -4, // crepúsculo: horizonte cálido, cenit ya azul oscuro
    zenith: '#0f2152', horizon: '#d98a6a', glow: '#f2a070', cloud: '#a8667a', cloudLight: 0.6,
    sun: '#ff9466', sunI: 0.35, sky: '#6f7fbf', ground: '#4a3028', hemi: 0.6, exposure: 1.1,
    far: '#5a5a7a', farI: 0.6, stars: 0.25, night: 0.55, fog: '#7a7590',
  },
  {
    h: 4, // hora dorada (el ambiente de atardecer de las versiones anteriores)
    zenith: '#17357a', horizon: '#ffb877', glow: '#ffd08a', cloud: '#ffb48a', cloudLight: 1,
    sun: '#ffc890', sunI: 3.1, sky: '#8eaee0', ground: '#6e4a3a', hemi: 0.95, exposure: 1.0,
    far: '#ffffff', farI: 0.95, stars: 0, night: 0, fog: '#9fb0c8',
  },
  {
    h: 14, // mañana / media tarde
    zenith: '#2457a8', horizon: '#d9d6cf', glow: '#fff0c8', cloud: '#fff1df', cloudLight: 1,
    sun: '#ffe2b8', sunI: 3.3, sky: '#9dbbe6', ground: '#7a5a44', hemi: 1.0, exposure: 0.98,
    far: '#ffffff', farI: 1, stars: 0, night: 0, fog: '#aebfd4',
  },
  {
    h: 28, // pleno día
    zenith: '#2a66c0', horizon: '#b9d3ee', glow: '#fff8e8', cloud: '#ffffff', cloudLight: 1,
    sun: '#fff3e0', sunI: 3.4, sky: '#a6c6ee', ground: '#806450', hemi: 1.05, exposure: 0.95,
    far: '#ffffff', farI: 1, stars: 0, night: 0, fog: '#b4c8de',
  },
];
const COLOR_KEYS = ['zenith', 'horizon', 'glow', 'cloud', 'sun', 'sky', 'ground', 'far', 'fog'];
const NUM_KEYS = ['cloudLight', 'sunI', 'hemi', 'exposure', 'farI', 'stars', 'night'];
for (const k of KEYS) for (const c of COLOR_KEYS) k[c] = new THREE.Color(k[c]); // pasa a lineal

/** Estado completo del cielo para una fecha. */
export function skyState(date, out = { colors: {} }) {
  const sun = SunCalc.getPosition(date, PLAZA.lat, PLAZA.lon);
  const moon = SunCalc.getMoonPosition(date, PLAZA.lat, PLAZA.lon);
  const illum = SunCalc.getMoonIllumination(date);
  const h = THREE.MathUtils.radToDeg(sun.altitude);
  let i = 0;
  while (i < KEYS.length - 2 && h > KEYS[i + 1].h) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = THREE.MathUtils.smoothstep(h, a.h, b.h);
  for (const c of COLOR_KEYS) (out.colors[c] ||= new THREE.Color()).copy(a[c]).lerp(b[c], t);
  for (const n of NUM_KEYS) out[n] = a[n] + (b[n] - a[n]) * t;
  out.date = date;
  out.sunAltitude = h;
  out.sunDir = direction(sun.azimuth, sun.altitude, out.sunDir);
  out.moonDir = direction(moon.azimuth, moon.altitude, out.moonDir);
  out.moonUp = Math.max(0, Math.sin(moon.altitude));
  out.moonPhase = illum.fraction;
  out.band = h < -8 ? 'noche' : h < 2 ? 'crepúsculo' : h < 12 ? (date.getUTCHours() + UTC_OFFSET_H + 24) % 24 < 12 ? 'amanecer' : 'atardecer' : h < 24 ? ((date.getUTCHours() + UTC_OFFSET_H + 24) % 24 < 12 ? 'mañana' : 'tarde') : 'día';
  return out;
}

/*
 * Bóveda del cielo: degradado por altura, halo del sol, disco de la luna, estrellas y las nubes del
 * cielo pintado del GLB. Las nubes se separan del fondo azul por su tono (las nubes del atardecer
 * pintado son cálidas) y se vuelven a colorear según la hora; un ruido suave las hace derivar.
 */
export function createSkyMaterial(paintedMap) {
  return new THREE.ShaderMaterial({
    name: 'Cielo según la hora',
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uPainted: { value: paintedMap },
      uZenith: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uGlow: { value: new THREE.Color() },
      uCloud: { value: new THREE.Color() },
      uCloudLight: { value: 1 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uMoonDir: { value: new THREE.Vector3(0, -1, 0) },
      uMoonPhase: { value: 1 },
      uStars: { value: 0 },
      uNight: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      varying vec2 vUv;
      void main() {
        vDir = normalize(position);
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uPainted;
      uniform vec3 uZenith, uHorizon, uGlow, uCloud, uSunDir, uMoonDir;
      uniform float uCloudLight, uMoonPhase, uStars, uNight, uTime;
      varying vec3 vDir;
      varying vec2 vUv;
      float hash(vec3 p) { p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        float a = hash(vec3(i, 1.)), b = hash(vec3(i + vec2(1, 0), 1.)), c = hash(vec3(i + vec2(0, 1), 1.)), d = hash(vec3(i + 1., 1.));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
      float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= .5; } return s; }
      void main() {
        vec3 dir = normalize(vDir);
        float up = clamp(dir.y, 0., 1.);
        // Degradado: horizonte ancho y cálido, cenit profundo.
        vec3 col = mix(uHorizon, uZenith, pow(up, .45));
        // Halo del sol: más ancho cuando está bajo.
        float sunDot = max(dot(dir, uSunDir), 0.);
        float low = 1. - smoothstep(0., .5, uSunDir.y);
        col += uGlow * (pow(sunDot, 6.) * (.25 + .55 * low) + pow(sunDot, 64.) * .6) * smoothstep(-.25, .02, uSunDir.y);
        col += uGlow * smoothstep(.9994, .9998, sunDot) * 4. * step(0., uSunDir.y);
        // Nubes: máscara del cielo pintado (tono cálido sobre azul), suavizada y con relieve de ruido
        // que deriva despacio. El lado que mira al sol se aclara; la base queda en sombra.
        vec3 painted = texture2D(uPainted, vUv, 2.).rgb;
        float horizonFade = smoothstep(.015, .14, dir.y);
        float mask = smoothstep(-.02, .3, painted.r - painted.b * .75) * horizonFade;
        vec2 q = dir.xz / max(dir.y + .1, .1);
        vec2 wind = vec2(uTime * .006, uTime * .002);
        float detail = fbm(q * 1.1 + wind);
        float puffs = smoothstep(.58, .82, fbm(q * .45 + wind * .6)) * .45 * smoothstep(.06, .35, dir.y);
        float clouds = clamp(mask * (.3 + .95 * detail) + puffs, 0., 1.);
        float lit = clamp(.45 + .55 * pow(sunDot, 2.) + .35 * (detail - .5), 0., 1.);
        vec3 cloudCol = uCloud * mix(.58, 1.12, lit) * uCloudLight;
        col = mix(col, cloudCol, clouds * .85);
        // Noche: estrellas (se apagan detrás de las nubes) y la luna con su fase aproximada.
        if (uStars > 0.) {
          vec3 cell = floor(dir * 420.);
          float star = step(.9965, hash(cell)) * smoothstep(.05, .25, dir.y);
          float twinkle = .65 + .35 * sin(uTime * 2. + hash(cell + 7.) * 40.);
          col += vec3(.85, .9, 1.) * star * twinkle * uStars * (1. - clouds) * 1.4;
        }
        float moonDot = dot(dir, uMoonDir);
        float disc = smoothstep(.99955, .9997, moonDot) * step(0., uMoonDir.y);
        col += vec3(.95, .93, .85) * disc * (.25 + .75 * uMoonPhase) * 2.2 * uNight;
        col += vec3(.35, .42, .6) * pow(max(moonDot, 0.), 24.) * .25 * uNight * uMoonPhase * step(0., uMoonDir.y);
        // Bajo el horizonte (no se ve, pero cuenta en los reflejos): tierra en penumbra.
        col = mix(col, uHorizon * .35, smoothstep(0., -.08, dir.y));
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** Uniformes del cielo desde un estado. */
export function applySky(material, s) {
  const u = material.uniforms;
  u.uZenith.value.copy(s.colors.zenith);
  u.uHorizon.value.copy(s.colors.horizon);
  u.uGlow.value.copy(s.colors.glow);
  u.uCloud.value.copy(s.colors.cloud);
  u.uCloudLight.value = s.cloudLight;
  u.uSunDir.value.copy(s.sunDir);
  u.uMoonDir.value.copy(s.moonDir);
  u.uMoonPhase.value = s.moonPhase;
  u.uStars.value = s.stars;
  u.uNight.value = s.night;
}
