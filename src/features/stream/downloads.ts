/** Déclenche le téléchargement d'un fichier généré dans le navigateur. */
export const downloadBlob = (blob: Blob, fileName: string): void => {
  const url = URL.createObjectURL(blob);
  downloadUrl(url, fileName);
  URL.revokeObjectURL(url);
};

export const downloadUrl = (url: string, fileName: string): void => {
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
};

export const downloadCanvasAsJpeg = (canvas: HTMLCanvasElement, fileName: string): void => {
  downloadUrl(canvas.toDataURL("image/jpeg", 0.9), fileName);
};

/** Nom de fichier sûr à partir du nom de la caméra. */
export const toFileNamePrefix = (name: string): string =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "camera";
