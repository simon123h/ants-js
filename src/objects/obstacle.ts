import GameObject from "../gameobject";

// Class for obstacles
export default class Obstacle extends GameObject {
  constructor(x?: number, y?: number, width?: number, height?: number) {
    super();
    this.x = x ?? 0;
    this.y = y ?? 0;
    this.width = width || 90;
    this.height = height || 500;
  }

  detect(ant: any): void {
    if (ant.collision_timeout <= 10) {
      ant.direction += Math.PI;
      ant.collision_timeout = 10;
    }
  }

  // called when the obstacle is detected by an ant's probes
  leftProbeDetect(ant: any): void {
    if (ant.collision_timeout <= 10) {
      ant.direction += 1;
      ant.collision_timeout = 10;
    }
  }
  rightProbeDetect(ant: any): void {
    if (ant.collision_timeout <= 10) {
      ant.direction -= 1;
      ant.collision_timeout = 10;
    }
  }
}
