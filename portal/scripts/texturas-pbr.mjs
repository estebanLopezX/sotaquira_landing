/**
 * Texturas PBR de Poly Haven (CC0) para la calzada y las tejas de la plaza 3D.
 *
 * Fuente (licencia CC0, https://polyhaven.com/license):
 *   - Cobblestone Pavement (Charlotte Baglioni) · https://polyhaven.com/a/cobblestone_pavement · 2,5 × 2,5 m
 *   - Clay Roof Tiles 02 (Amal Kumar)            · https://polyhaven.com/a/clay_roof_tiles_02    · 2,5 × 2,5 m
 * Se usan los mapas de 2K: _diff (color), _nor_gl (normales OpenGL) y _arm (R oclusión, G rugosidad, B metal),
 * reducidos a 1024 px en WebP. El canal _arm sirve tal cual como metallicRoughness y oclusión de glTF.
 * La escala por metro la fija PlazaScene (TEXTURE_METERS) según la densidad UV de cada malla.
 *
 * Uso (desde portal/):
 *   node scripts/texturas-pbr.mjs <carpeta con los .jpg de Poly Haven> [modelo.glb]
 * Necesita las dependencias de desarrollo @gltf-transform/*, meshoptimizer y sharp.
 */
import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const [dir, glbArg] = process.argv.slice(2);
if (!dir) { console.error('Uso: node scripts/texturas-pbr.mjs <carpeta de texturas> [modelo.glb]'); process.exit(1); }
const GLB = glbArg || 'public/modelo/plaza-sotaquira.glb';
const SIZE = 1024;

const JOBS = [
  { material: 'Calzada de adoquín gris (PBR)', asset: 'cobblestone_pavement', label: 'Adoquín Poly Haven', tint: [1, 1, 1, 1], normalScale: 1 },
  { material: 'Tejas de barro', asset: 'clay_roof_tiles_02', label: 'Teja de barro Poly Haven', tint: [1, 0.95, 0.93, 1], normalScale: 1 },
];

await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(GLB);

const webp = async (file, kind) => {
  const img = sharp(path.join(dir, file)).resize(SIZE, SIZE);
  return kind === 'color' ? img.webp({ quality: 82 }).toBuffer() : img.webp({ quality: 90 }).toBuffer();
};

for (const job of JOBS) {
  const material = doc.getRoot().listMaterials().find((m) => m.getName() === job.material);
  if (!material) throw new Error(`No está el material «${job.material}»`);
  const make = async (suffix, kind, name) => doc.createTexture(`${job.label} · ${name}`)
    .setMimeType('image/webp').setImage(await webp(`${job.asset}_${suffix}.jpg`, kind));
  const color = await make('diff', 'color', 'color');
  const normal = await make('nor_gl', 'data', 'relieve');
  const arm = await make('arm', 'data', 'oclusión, rugosidad y metal');
  // Conserva el muestreador y la transformación de textura que ya tenía el material.
  const keep = (info) => info?.getExtension('KHR_texture_transform');
  const transform = keep(material.getBaseColorTextureInfo());
  const old = [material.getBaseColorTexture(), material.getNormalTexture(), material.getMetallicRoughnessTexture(), material.getOcclusionTexture()];
  material.setBaseColorTexture(color).setNormalTexture(normal).setMetallicRoughnessTexture(arm).setOcclusionTexture(arm)
    .setBaseColorFactor(job.tint).setNormalScale(job.normalScale).setMetallicFactor(1).setRoughnessFactor(1).setOcclusionStrength(1);
  for (const info of [material.getBaseColorTextureInfo(), material.getNormalTextureInfo(), material.getMetallicRoughnessTextureInfo(), material.getOcclusionTextureInfo()]) {
    info.setWrapS(10497).setWrapT(10497);
    if (transform) info.setExtension('KHR_texture_transform', transform.clone());
  }
  for (const t of old) if (t && t.listParents().length <= 1) t.dispose();
  console.log(`✓ ${job.material} ← ${job.asset}`);
}

await io.write(GLB, doc);
console.log(`${GLB}: ${(fs.statSync(GLB).size / 1e6).toFixed(2)} MB`);
