const KEY = "jinx_picture";
const LONGEST_SIDE = 1280;

export async function savePicture(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const picture = canvas.toDataURL("image/jpeg", 0.82);
  localStorage.setItem(KEY, picture);
  return picture;
}

export function loadPicture(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
