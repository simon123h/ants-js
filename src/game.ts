import Scent from "./scent";
import ObjectMap from "./objectmap";
import GameObject from "./gameobject";
import Ant from "./ant";
import Sugar from "./objects/sugar";
import Nest from "./objects/nest";

export class AntGame {
  width: number;
  height: number;
  objects: GameObject[];
  private _ants: Ant[];
  scents: {
    ant: Scent;
    nest: Scent;
    sugar: Scent;
    [key: string]: Scent;
  };
  game_intvl: any; // Type for interval ID or null
  objMap: ObjectMap;
  settings: {
    scent_view: boolean;
    substeps: number;
    scent_interval: number;
    sugar_amount: number;
    sugar_count: number;
    max_ants: number;
  };
  private scentTick: number;
  stats: {
    score: number;
    rel_score: number;
    start_time?: number;
  };

  constructor(
    width: number = typeof window !== "undefined" ? window.innerWidth : 800,
    height: number = typeof window !== "undefined" ? window.innerHeight : 600,
  ) {
    this.width = width;
    this.height = height;
    // array of objects in the game (including ants)
    this.objects = [];
    this._ants = [];
    // array of scents in the game
    this.scents = {
      ant: new Scent(15, "rgb(255, 0, 0)", 80, this.width, this.height, 0.45, 0.015),
      nest: new Scent(15, "rgb(220, 220, 0)", 30, this.width, this.height, 0.45, 0.006),
      sugar: new Scent(15, "rgb(0, 0, 255)", 37, this.width, this.height, 0.45, 0.006),
    };

    // the interval for the game loop
    this.game_intvl = null;
    // game object map, TODO: can I find some better algorithm for this?
    this.objMap = new ObjectMap(15);
    this.settings = {
      scent_view: true,
      substeps: 1,
      scent_interval: 4,
      sugar_amount: 250,
      sugar_count: 3,
      max_ants: 500,
    };
    this.scentTick = 0;
    this.stats = {
      score: 0,
      rel_score: 0,
    };
  }

  // do a step for every object in the game
  step(): void {
    if (this.settings.substeps < 0) this.settings.substeps = 0;
    for (let i = 0; i < this.settings.substeps; i++) {
      this.compactObjects();
      let activeSugar = 0;
      const objCount = this.objects.length;
      for (let j = 0; j < objCount; j++) {
        const obj = this.objects[j];
        if (!obj.deleted) {
          if (obj instanceof Sugar) activeSugar++;
          obj.step();
        }
      }
      if (activeSugar < this.settings.sugar_count && this.get_nest()) {
        this.add_object(new Sugar(this.width * Math.random(), this.height * Math.random()), true);
      }
      this.scentTick++;
      if (this.scentTick >= this.settings.scent_interval) {
        const dt = this.scentTick;
        this.scentTick = 0;
        for (const a in this.scents) this.scents[a].step(dt);
      }
    }
  }

  // compact deleted objects in O(N) and rebuild spatial map if needed
  private compactObjects(): void {
    let writeIdx = 0;
    let removed = false;
    for (let i = 0; i < this.objects.length; i++) {
      const obj = this.objects[i];
      if (obj.deleted) {
        removed = true;
      } else {
        this.objects[writeIdx++] = obj;
      }
    }
    if (removed) {
      this.objects.length = writeIdx;
      this._ants = this.objects.filter((o) => o instanceof Ant) as Ant[];
      this.objMap.rebuild(this.objects);
    }
  }

  // add an object to the game
  add_object(obj: GameObject, prevent_collisions: boolean = false): void {
    let n = 0;
    // do not place objects onto each other if prevent_collisions == true
    while (prevent_collisions && n < 100 && this.objMap.get(obj.x, obj.y).length > 0) {
      n++;
      obj.x = this.width * Math.random();
      obj.y = this.height * Math.random();
    }
    this.objects.push(obj);
    if (obj instanceof Ant) this._ants.push(obj);
    this.objMap.rebuild(this.objects);
  }

  // mark an object for removal (compacted on next step)
  remove_object(obj: GameObject): void {
    obj.deleted = true;
  }

  // get an ant nest from the objects
  get_nest(): GameObject | undefined {
    for (const obj of this.objects) if (obj instanceof Nest && !obj.deleted) return obj;
    return undefined;
  }

  get ants(): Ant[] {
    return this._ants;
  }
}

export const game = new AntGame();
