/** Descarga un archivo binario informando el avance real (0–1) cuando el servidor da el tamaño. */
export async function fetchWithProgress(url, onProgress) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se pudo descargar el archivo (${response.status})`);
  const total = Number(response.headers.get('content-length')) || 0;
  // Con gzip/brotli el content-length no corresponde a los bytes descomprimidos: se lee de una vez.
  if (!response.body || !total || response.headers.get('content-encoding')) return response.arrayBuffer();
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress?.(Math.min(1, received / total));
  }
  const out = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length; }
  return out.buffer;
}
