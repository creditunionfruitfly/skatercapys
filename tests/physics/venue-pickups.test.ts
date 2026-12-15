import { describe, expect, it } from 'vitest';
import stages from '../../data/stages.json' with {type:'json'};
import { collisionWorld } from '../../src/physics/world.ts';
import type { Play } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { golden, skate, type Target } from './venue-pilot.ts';

// One continuous route per word, all from spawn_start. The pickup itself is
// detected by Career logic. A waypoint only tells the rider where to steer.
const routes: Record<string,Target[]> = {
  'pantanal': [
    [-16,0,'pop'],[2,0],[2,-14],[-10.44,-14,'collect'],[1,-14],
    [1,1],[7,6],[15,6,'grind'],[34,6],[34,28],
    [18,26],[0,26,'pop'],[-9,26],
  ],
  'sao-paulo': [
    [30,0],[30,8,'tight'],[14,8,'collect'],[-28,10],[-29,24],
    [-9,24,'grind'],
  ],
  'copacabana': [
    [-24,0,'collect'],[-17,9],[-6,9,'collect'],[20,11,'collect'],[31,-19],
    [-19,-20],[-19,-25,'tight'],[-7,-25,'collect'],
  ],
  'morro': [
    [32,0],[32,8,'tight'],[18.87,8.42,'slow'],[4,10],[-24,10],
    [-25,15,'tight'],[-4,15,'collect'],
  ],
  'itaipu': [
    [16,0],[16,8],[14,8,'grind'],[-23,8],[-38,8],
    [-38,0],[17,0],[17,-8],[-4,-8],[-4,-21,'collect'],
  ],
  'capivarao': [
    [22,0,'collect'],[18,0],[6,0],[6,13,'collect'],[6,21],
    [-31,21],[-37,15],[-37,-26],[-11,-24,'collect'],
  ],
  'rio-airport': [
    [23,0],[23,24],[30,23,'collect'],[36,23],[36,-13.1],
    [31,-13.1,'collect'],[25,-6],[0,-6],[0,-13,'collect'],[0,-20],
    [-25,-22,'collect'],[-33,-20],[-33,19],[-19,19,'collect'],[-8,28],
    [-1,28],[-1,19.4,'pop'],[-1,10.2,'collect'],
  ],
  'neon-lounge': [
    [27,0],[27,14],[25,14,'collect'],[-9,15,'collect'],[-26,16],
    [-26,5],[9,5.1,'collect'],[23,5],[23,24],[16,24,'grind'],
    [-16,24],[-39,23],[-39,-20],[-19,-20],[-19,-15,'slow'],
    [-18,-13,'tight'],[-19,-10,'tight'],[-18,-6],[-34,-5],[-34,-20],
    [-9,-23,'collect'],
  ],
  'sugarloaf': [
    [20,0],[31,0,'tight'],[29,8,'tight'],[23.11,8,'collect'],[17.29,8],[16.65,8,'grind'],
    [-19,8],[-26,8],[-26,23],[-6,25,'collect'],[-35,24],[-36,19,'tight'],
    [-30,18.6],[12,18.6,'collect'],[24,18.6,'tight'],[35,18.6,'tight'],
    [37,-5],[37,-21],[26,-20,'collect'],[-5,-20],[-5,-13,'collect'],
  ],
  'amazon': [
    [32,0,'collect'],[41,-4,'tight'],[11,-6.39,'tight'],[6.4,-14,'collect'],[10,-21],
    [27,-21,'collect'],[33,-21],[33,8],[16,8,'collect'],[16,16,'tight'],
    [-8,16,'collect'],[-20,16],[-20,8],[-14,8,'collect'],[-25,8],
    [-25,22],[-2,24,'collect'],
  ],
  'brasilia': [
    [7,0,'collect'],[7,7.2,'tight'],[12,7.2,'collect'],[33,7],[36,22],
    [0,24],[-2,24,'collect'],[-11,20],[-34,21],[-34,16.9,'tight'],
    [-17,14.85,'collect'],[38,15.15],[38,-25],[27,-24,'collect'],[10,-24,'grind'],
    [10,-14,'collect'],
  ],
  'onsen': [
    [25,0],[25,13,'tight'],[21,12.25,'slow'],[16,16,'slow'],[2,12,'collect'],
    [1.4,7],[-21,6],[-20.9,12,'collect'],[-23,23],[-8,24,'collect'],
    [26,27],[25,-24],[24,-24,'collect'],[18,-19.8,'slow'],[4,-20.1,'collect'],
    [-8,-20],[-8,-15,'collect'],
  ],
};

const play: Play = {mode:'career',deck:'default',speed:false,heats:[]};
for (const {id,letters} of stages.stages.slice(1)) {
  const world = collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
  describe(id+' pickups', () => {
    it.each(['smart','classic'])('spells '+letters+' in one %s run',layout => {
      const landmark = id === 'morro' || id === 'sugarloaf';
      const rail = id === 'rio-airport' ? 'rail_xray' : id === 'neon-lounge' ? 'rail_jackpot' : '';
      const targets = routes[id]!;
      const lap = skate(world,id,targets,{layout,play,rail,landmark,maxTicks:7200});
      expect(lap.corner).toBe(targets.length);
      expect(lap.progress.letters).toEqual(Array(letters.length).fill(true));
      expect(lap.progress.goals.has('letters')).toBe(true);
      expect(lap.progress.seconds).toBeGreaterThan(0);
      expect(lap.state.grounded).toBe(true);
    });

    it('can still collect the fruit with the permanent airport speed bonus',() => {
      const lap = skate(world,id,golden[id]!,{play:{...play,speed:true}});
      expect(lap.progress.pickups.has('yuzu_golden')).toBe(true);
      expect(lap.progress.goals.has('yuzu')).toBe(true);
    });
  });
}
