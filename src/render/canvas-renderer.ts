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
  if (obj instanceof Ant && obj.deadTimer > 0) {
    context.globalAlpha = 0.35;
  }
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

let combinedScentBuffer: {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  imageData: ImageData;
} | null = null;

export function drawScents(
  context: CanvasRenderingContext2D,
  scents: { ant: Scent; nest: Scent; sugar: Scent },
): void {
  const { ant, nest, sugar } = scents;
  const w = ant.gridW;
  const h = ant.gridH;
  const res = ant.resolution;

  if (!combinedScentBuffer || combinedScentBuffer.canvas.width !== w || combinedScentBuffer.canvas.height !== h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    combinedScentBuffer = { canvas, ctx, imageData: ctx.createImageData(w, h) };
  }

  const pixels = combinedScentBuffer.imageData.data;
  const antData = ant.data;
  const nestData = nest.data;
  const sugarData = sugar.data;
  const antMax = ant.max;
  const nestMax = nest.max;
  const sugarMax = sugar.max;

  for (let idx = 0; idx < antData.length; idx++) {
    const a = Math.min(antData[idx] / antMax, 1);
    const n = Math.min(nestData[idx] / nestMax, 1);
    const s = Math.min(sugarData[idx] / sugarMax, 1);
    const p = idx * 4;

    if (a <= 0.001 && n <= 0.001 && s <= 0.001) {
      pixels[p + 3] = 0;
      continue;
    }

    // ant: rgb(255,0,0), nest: rgb(220,220,0), sugar: rgb(0,0,255)
    const r = Math.min(255, Math.round(a * 255 + n * 220));
    const g = Math.min(255, Math.round(n * 220));
    const b = Math.min(255, Math.round(s * 255));
    const alpha = Math.max(a, n, s);

    pixels[p] = r;
    pixels[p + 1] = g;
    pixels[p + 2] = b;
    pixels[p + 3] = Math.round(alpha * 128);
  }

  combinedScentBuffer.ctx.putImageData(combinedScentBuffer.imageData, 0, 0);
  context.imageSmoothingEnabled = true;
  context.drawImage(combinedScentBuffer.canvas, 0, 0, w * res, h * res);
}

export function drawScent(context: CanvasRenderingContext2D, scent: Scent): void {
  drawScents(context, { ant: scent, nest: scent, sugar: scent });
}
