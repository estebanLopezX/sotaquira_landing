import * as THREE from 'three';

const WRAP = { 33071: THREE.ClampToEdgeWrapping, 33648: THREE.MirroredRepeatWrapping, 10497: THREE.RepeatWrapping };

/**
 * Decodifica las texturas incrustadas en el GLB con createImageBitmap, sin URLs blob:.
 * Algunos visores (p. ej. vistas previas aisladas) prohíben blob:, que es lo que usa GLTFLoader por defecto.
 * Admite imágenes WebP (EXT_texture_webp) además de PNG/JPEG.
 */
export class EmbeddedTextures {
  constructor(parser, { maxSize = 4096 } = {}) {
    this.parser = parser;
    this.maxSize = maxSize;
    this.name = 'sotaquira_embedded_textures';
    this.cache = new Map();
  }

  loadTexture(index) {
    const { json } = this.parser;
    const def = json.textures[index];
    const sourceIndex = def.extensions?.EXT_texture_webp?.source ?? def.source;
    const source = json.images[sourceIndex];
    if (source?.bufferView === undefined) return null;
    if (!this.cache.has(index)) this.cache.set(index, this.#decode(index, def, source));
    return this.cache.get(index);
  }

  async #decode(index, def, source) {
    const view = await this.parser.getDependency('bufferView', source.bufferView);
    const blob = new Blob([view], { type: source.mimeType || 'image/png' });
    let image;
    try {
      image = await createImageBitmap(blob, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    } catch {
      image = await createImageBitmap(blob);
    }
    // Equipos modestos: las texturas más grandes se reducen al decodificar (mismo aspecto a la distancia
    // de la cámara, una cuarta parte de memoria de video por cada paso de 2K a 1K).
    if (Math.max(image.width, image.height) > this.maxSize) {
      const k = this.maxSize / Math.max(image.width, image.height);
      const small = await createImageBitmap(image, { resizeWidth: Math.round(image.width * k), resizeHeight: Math.round(image.height * k), resizeQuality: 'high' });
      image.close?.();
      image = small;
    }
    const texture = new THREE.Texture(image);
    texture.flipY = false;
    texture.name = def.name || source.name || '';
    const sampler = (this.parser.json.samplers || [])[def.sampler] || {};
    texture.wrapS = WRAP[sampler.wrapS] || THREE.RepeatWrapping;
    texture.wrapT = WRAP[sampler.wrapT] || THREE.RepeatWrapping;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    this.parser.associations.set(texture, { textures: index });
    return texture;
  }
}
