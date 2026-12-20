# 8. Crosscutting Concepts

## Performance & Optimization

### Implemented Patterns

- **Flat typed arrays for scent fields:** `Scent` uses `Float32Array` buffers (`data`, `temp`) instead of 2D object arrays.
- **Zero-allocation hot paths:** Probe/movement calculations use scalar float locals rather than temporary vector objects.
- **Tombstone compaction:** `AntGame.remove_object()` marks `obj.deleted = true` and `compactObjects()` compacts in-place in O(N) before `step()`, avoiding `splice()` mid-iteration.
- **Event-based canvas resizing:** Canvases resize only on `window` `resize` events rather than every frame.

### Prioritized Optimization Backlog

**High impact**

- **Reduce scent update frequency:** `Scent.step()` runs O(grid) work every tick; throttle diffusion to every N physics steps or increase `resolution` when simulating large colonies.

**Medium impact**

- **Cache velocity components:** Store `vx` and `vy` on `Ant` and recompute only when `direction` or `speed` changes.
- **Maintain a separate `ants` list:** `game.ants` currently runs `this.objects.filter(...)` on every access; maintain a dedicated list updated on add/remove.

**Low impact**

- **Reduce RNG calls:** Batch probabilistic checks or use a faster PRNG if `Math.random()` becomes a bottleneck.

**Advanced / Future**

- **Web Workers:** Move simulation (`Ant.step()` + `Scent.step()`) off the main thread.
- **WebGL:** Offload scent diffusion to a fragment shader and use GPU instancing for rendering thousands of ants.
