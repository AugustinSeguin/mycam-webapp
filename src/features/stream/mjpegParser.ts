/**
 * Découpe un flux MJPEG (`multipart/x-mixed-replace`) en images JPEG complètes.
 *
 * Plutôt que d'analyser les en-têtes multipart, on repère les marqueurs JPEG :
 * début d'image FF D8, fin d'image FF D9. Les octets entre deux images (délimiteurs, en-têtes)
 * sont ignorés. La recherche reprend là où elle s'était arrêtée : pas de re-parcours du tampon.
 */
const SOI = [0xff, 0xd8] as const;
const EOI = [0xff, 0xd9] as const;
/** Au-delà, le tampon est considéré comme corrompu et vidé (protection mémoire). */
const MAX_BUFFER_BYTES = 2 * 1024 * 1024;

const indexOfMarker = (data: Uint8Array, marker: readonly [number, number], from: number): number => {
  for (let i = Math.max(from, 0); i < data.length - 1; i++) {
    if (data[i] === marker[0] && data[i + 1] === marker[1]) return i;
  }
  return -1;
};

export class MjpegParser {
  private buffer = new Uint8Array(0);
  private scanFrom = 0;

  /** Ajoute un morceau reçu du réseau ; renvoie les images complètes qu'il permet d'extraire. */
  push(chunk: Uint8Array): Uint8Array[] {
    this.append(chunk);
    const frames: Uint8Array[] = [];

    for (;;) {
      const start = indexOfMarker(this.buffer, SOI, 0);
      if (start < 0) {
        this.reset();
        break;
      }
      const end = indexOfMarker(this.buffer, EOI, Math.max(this.scanFrom, start + 2));
      if (end < 0) {
        this.discardBefore(start);
        this.scanFrom = Math.max(this.buffer.length - 1, 2);
        break;
      }
      frames.push(this.buffer.slice(start, end + 2));
      this.discardBefore(end + 2);
      this.scanFrom = 0;
    }

    if (this.buffer.length > MAX_BUFFER_BYTES) this.reset();
    return frames;
  }

  private append(chunk: Uint8Array): void {
    const merged = new Uint8Array(this.buffer.length + chunk.length);
    merged.set(this.buffer);
    merged.set(chunk, this.buffer.length);
    this.buffer = merged;
  }

  private discardBefore(index: number): void {
    this.buffer = this.buffer.slice(index);
  }

  private reset(): void {
    this.buffer = new Uint8Array(0);
    this.scanFrom = 0;
  }
}
