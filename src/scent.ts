// Scent emitted by ants (optimized: flat typed arrays)
export default class Scent {
  resolution: number;
  color: string;
  max: number;
  diffusivity: number;
  diffusionRate: number;
  decayRate: number;
  windX: number;
  windY: number;
  gridW: number;
  gridH: number;
  data: Float32Array;
  temp: Float32Array;

  constructor(
    res: number,
    color: string,
    max: number,
    worldWidth: number = typeof window !== "undefined" ? window.innerWidth : 800,
    worldHeight: number = typeof window !== "undefined" ? window.innerHeight : 600,
    diffusivity: number = 0.45,
    decayRate: number = 0.006,
    windX: number = 0,
    windY: number = 0,
  ) {
    this.resolution = res; // resolution of the grid in px
    this.color = color; // color for visualization
    this.max = max; // max value for visualization
    // Convert physical diffusivity (px²/step) to dimensionless stencil α = D / Δx² (<= 0.25 for stability)
    this.diffusivity = Math.max(diffusivity, 0);
    this.diffusionRate = Math.min(this.diffusivity / (res * res), 0.25);
    this.decayRate = Math.min(Math.max(decayRate, 0), 1);
    this.windX = windX;
    this.windY = windY;

    // compute grid size and allocate flat buffers
    this.gridW = Math.ceil(worldWidth / this.resolution) + 1;
    this.gridH = Math.ceil(worldHeight / this.resolution) + 1;
    const size = this.gridW * this.gridH;
    this.data = new Float32Array(size);
    this.temp = new Float32Array(size);
  }

  // helper: convert pixel coords -> grid index, returns -1 if out of bounds
  idxFromXY(x: number, y: number): number {
    const gx = Math.floor(x / this.resolution);
    const gy = Math.floor(y / this.resolution);
    if (gx < 0 || gy < 0 || gx >= this.gridW || gy >= this.gridH) return -1;
    return gx + gy * this.gridW;
  }

  // obtain bilinearly interpolated scent value at (x, y)
  get(x: number, y: number): number {
    const w = this.gridW;
    const h = this.gridH;
    const fx = x / this.resolution - 0.5;
    const fy = y / this.resolution - 0.5;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = fx - x0;
    const ty = fy - y0;

    const x1 = x0 + 1;
    const y1 = y0 + 1;

    const c00 = x0 >= 0 && y0 >= 0 && x0 < w && y0 < h ? this.data[x0 + y0 * w] : 0;
    const c10 = x1 >= 0 && y0 >= 0 && x1 < w && y0 < h ? this.data[x1 + y0 * w] : 0;
    const c01 = x0 >= 0 && y1 >= 0 && x0 < w && y1 < h ? this.data[x0 + y1 * w] : 0;
    const c11 = x1 >= 0 && y1 >= 0 && x1 < w && y1 < h ? this.data[x1 + y1 * w] : 0;

    const top = c00 + (c10 - c00) * tx;
    const bottom = c01 + (c11 - c01) * tx;
    return top + (bottom - top) * ty;
  }

  // increase the value of the scent at a position (x, y)
  push(x: number, y: number, value: number): void {
    const gx = Math.floor(x / this.resolution);
    const gy = Math.floor(y / this.resolution);
    if (gx < 0 || gy < 0 || gx >= this.gridW || gy >= this.gridH) return;
    const i = gx + gy * this.gridW;
    this.data[i] += value;
    // also add to surrounding cells (8-neighbors)
    const add = value / 3;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (ox === 0 && oy === 0) continue;
        const nx = gx + ox;
        const ny = gy + oy;
        if (nx >= 0 && ny >= 0 && nx < this.gridW && ny < this.gridH) {
          this.data[nx + ny * this.gridW] += add;
        }
      }
    }
  }

  /**
   * Advance the discretized 2D advection–diffusion–decay PDE by `dt` steps:
   *   ∂c/∂t = D ∇²c - v·∇c - λc
   * using a 5-point stencil + 1st-order upwind advection.
   */
  step(dt: number = 1): void {
    const w = this.gridW;
    const h = this.gridH;
    const data = this.data;
    const temp = this.temp;
    const alpha = Math.min((this.diffusivity * dt) / (this.resolution * this.resolution), 0.25);
    const cx = Math.max(-0.5, Math.min(0.5, (this.windX * 0.1 * dt) / this.resolution));
    const cy = Math.max(-0.5, Math.min(0.5, (this.windY * 0.1 * dt) / this.resolution));
    const decay = Math.pow(1 - this.decayRate, dt);

    // Boundary cells decay without diffusing out of bounds
    temp.fill(0);

    for (let y = 1; y < h - 1; y++) {
      const rowIndex = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = rowIndex + x;
        const center = data[idx];
        const laplacian = data[idx - 1] + data[idx + 1] + data[idx - w] + data[idx + w] - 4 * center;
        const advX = cx >= 0 ? -cx * (center - data[idx - 1]) : -cx * (data[idx + 1] - center);
        const advY = cy >= 0 ? -cy * (center - data[idx - w]) : -cy * (data[idx + w] - center);
        temp[idx] = Math.max(0, (center + alpha * laplacian + advX + advY) * decay);
      }
    }

    // Zero-copy buffer swap
    this.data = temp;
    this.temp = data;
  }

  // visualize the scent -> moved to src/render/canvas-renderer.ts
}
