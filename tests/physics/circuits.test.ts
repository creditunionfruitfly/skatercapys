import { describe, expect, it } from 'vitest';
import { Actions } from '../../src/input/actions.ts';
import { settings } from '../../src/input/layouts.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createSession } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

const world = collisionWorld(await loadLevel());
const circuits = [
  {
    name: 'beginner bank',
    // Carve onto the low table, ride off its edge and round the packing area.
    steps: [[31,'left'],[125,'push'],[39,'left'],[27,'push'],
      [39,'left'],[50,'push'],[38,'left'],[43,'push']],
    gaps: [], rails: [], bank: true, transfer: false,
  },
  {
    name: 'warehouse',
    // Turn into the shed, clear the spine, grind the rail and return along the bowl.
    steps: [[31,'left'],[210,'push'],[38,'right'],[138,'push'],[1,'transfer'],
      [95,'push'],[1,'grind'],[94,'push'],[39,'right'],[90,'push'],
      [38,'right'],[331,'push'],[77,'left'],[17,'push']],
    gaps: ['warehouse-transfer'], rails: ['rail_warehouse'], bank: false, transfer: true,
  },
  {
    name: 'wetlands',
    // Clear the caiman and two separate water cuts. Take the west bridge home.
    steps: [[112,'push'],[24,'charge'],[271,'push'],[39,'right'],[20,'push'],
      [24,'charge'],[62,'push'],[38,'right'],[257,'push'],[77,'left'],[81,'push'],
      [24,'charge'],[85,'push'],[77,'right'],[256,'push'],[38,'right'],[205,'push'],[39,'right']],
    gaps: ['the-marshmallow-hop','dock-skip','over-the-reeds'], rails: [], bank: false, transfer: false,
  },
] as const;

describe.each(['smart','classic'])('%s keyboard from spawn_start', layout => {
  it.each(circuits)('completes the $name circuit and rejoins the roll-in', route => {
    const config = settings(new URLSearchParams({ layout }));
    const input = new Actions();
    input.layout = config.keys;
    const jump = layout === 'classic' ? 'Space' : 'KeyS';
    const keys = {
      push: ['ArrowUp'], left: ['ArrowUp','ArrowLeft'], right: ['ArrowUp','ArrowRight'],
      charge: ['ArrowUp',jump], transfer: [jump], grind: [layout === 'classic' ? 'KeyL' : 'KeyW'],
    };
    const { state, run, step } = createSession(world, 'pantanal', config, 'circuits');
    const rails = new Set<string>();
    let tick = 0, bank = false, transfer = false;
    expect(state.upright).toBe(false);
    for (const [ticks, command] of route.steps) {
      const next = keys[command];
      for (const key of input.keys) if (!next.includes(key)) input.key(key, false);
      for (const key of next) if (!input.keys.has(key)) input.key(key, true);
      for (let i = 0; i < ticks; i++) {
        step(input.read(++tick));
        if (state.mode === 'bail' || state.respawned || state.splash) {
          throw new Error('Interrupted at tick ' + tick + ' on ' + route.name);
        }
        const { x, y, z } = state.position;
        bank ||= state.grounded && x < -32 && x > -36 && z < -10 && z > -18 && y > .53;
        transfer ||= state.transfer;
        if (state.rail) rails.add(state.rail);
      }
    }
    expect({ bank, transfer, rails: [...rails], gaps: [...run.discovered] }).toEqual({
      bank: route.bank, transfer: route.transfer, rails: route.rails, gaps: route.gaps,
    });
    expect(state.position.distanceTo(world.spawn)).toBeLessThan(.12);
    expect(Math.cos(state.yaw - world.yaw)).toBeGreaterThan(.999);
    expect(state.grounded && state.upright).toBe(true);
    expect(state.speed).toBeGreaterThan(7);
  });
});
