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

export function drawScent(context: CanvasRenderingContext2D, scent: Scent): void {
  context.fillStyle = scent.color;
  const w = scent.gridW;
  const res = scent.resolution;
  for (let idx = 0; idx < scent.data.length; idx++) {
    let val = scent.data[idx] / scent.max;
    if (val <= 0.001) continue;
    if (val > 1) val = 1;
    const gx = idx % w;
    const gy = Math.floor(idx / w);
    context.globalAlpha = val * 0.5;
    context.fillRect(gx * res, gy * res, res, res);
  }
  context.globalAlpha = 1;
}
