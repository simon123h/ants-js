// Base class for all simulation objects

export default class GameObject {
  x: number;
  y: number;
  direction: number;
  width: number;
  height: number;
  deleted: boolean;
  isAgent: boolean;

  constructor(x?: number, y?: number) {
    this.x = x ?? 0; // x position
    this.y = y ?? 0; // y position
    this.direction = 0; // orientation (rad)
    this.width = 0;
    this.height = 0;
    this.deleted = false;
    this.isAgent = false;
  }

  // called at every step during the game loop
  step(): void {}

  // called if the object is detected by an ant
  detect(_ant: any): void {}
  // called if the object is probed by an ant
  leftProbeDetect(_ant: any): void {}
  rightProbeDetect(_ant: any): void {}
}
