import Resources from "../resources";
import GameObject from "../gameobject";
import Ant from "../ant";
import Sugar from "../objects/sugar";
import Nest from "../objects/nest";
import Obstacle from "../objects/obstacle";
import Slowzone from "../objects/slowzone";
import Scent from "../scent";

function getImageForObject(obj: GameObject): HTMLImageElement {
  if (obj instanceof Ant) {
    return Resources.get(obj.cargo === "sugar" ? "antWithSugar" : "ant");
  }
  if (obj instanceof Sugar) return Resources.get("sugar");
  if (obj instanceof Nest) return Resources.get("nest");
  if (obj instanceof Obstacle) return Resources.get("obstacle");
  if (obj instanceof Slowzone) return Resources.get("slowzone");
  return Resources.get("default");
}

export function drawObject(context: CanvasRenderingContext2D, obj: GameObject): void {
  const image = getImageForObject(obj);
  const w = obj.width || image.width;
  const h = obj.height || image.height;
  context.save();
  context.translate(obj.x, obj.y);
  context.rotate(obj.direction);
  context.drawImage(image, -w / 2, -h / 2, w, h);
  context.restore();

  if (obj instanceof Sugar) {
    context.fillStyle = "#888";
    const perc = ((obj.amount / obj.max) * 100).toFixed(0);
    context.font = "10px sans-serif";
    context.textAlign = "center";
    context.fillText(`${perc}%`, obj.x, obj.y - 26);
  }
}

const scentBuffers = new WeakMap<
  Scent,
  { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; imageData: ImageData; rgb: [number, number, number] }
>();

function parseRgb(color: string): [number, number, number] {
  const match = color.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (!match) return [255, 255, 255];
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function drawScent(context: CanvasRenderingContext2D, scent: Scent): void {
  const w = scent.gridW;
  const h = scent.gridH;
  const res = scent.resolution;

  let buf = scentBuffers.get(scent);
  if (!buf || buf.canvas.width !== w || buf.canvas.height !== h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const imageData = ctx.createImageData(w, h);
    buf = { canvas, ctx, imageData, rgb: parseRgb(scent.color) };
    scentBuffers.set(scent, buf);
  }

  const pixels = buf.imageData.data;
  const [r, g, b] = buf.rgb;
  const data = scent.data;
  const max = scent.max;

  for (let idx = 0; idx < data.length; idx++) {
    let val = data[idx] / max;
    const p = idx * 4;
    if (val <= 0.001) {
      pixels[p + 3] = 0;
      continue;
    }
    if (val > 1) val = 1;
    pixels[p] = r;
    pixels[p + 1] = g;
    pixels[p + 2] = b;
    pixels[p + 3] = Math.round(val * 128);
  }

  buf.ctx.putImageData(buf.imageData, 0, 0);
  context.imageSmoothingEnabled = false;
  context.drawImage(buf.canvas, 0, 0, w * res, h * res);
}
