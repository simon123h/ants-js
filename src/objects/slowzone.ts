import GameObject from "../gameobject";

export default class Slowzone extends GameObject {
  factor: number;

  constructor(x?: number, y?: number, width?: number, height?: number, factor: number = 3) {
    super();
    this.x = x ?? 0;
    this.y = y ?? 0;
    this.width = width || 150;
    this.height = height || 150;
    this.factor = factor;
  }

  detect(ant: any): void {
    if (ant.speed == ant.default_speed) {
      setTimeout(function () {
        ant.speed = ant.default_speed;
      }, 400);
      ant.speed = ant.default_speed / this.factor;
    }
  }
}
