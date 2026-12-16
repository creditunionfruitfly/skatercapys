import { describe, expect, it } from 'vitest';
import features from '../../data/flags.json' with { type: 'json' };
import physics from '../../data/physics.json' with { type: 'json' };
import spike from '../../data/skater.json' with { type: 'json' };
import catalog from '../../data/stages.json' with { type: 'json' };
import en from '../../data/strings/en.json' with { type: 'json' };
import pt from '../../data/strings/pt-BR.json' with { type: 'json' };
import table from '../../data/tricks.json' with { type: 'json' };

function checkIds(rows: { id: string }[]): void {
  expect(rows.length).toBeGreaterThan(0);
  expect(new Set(rows.map(({ id }) => id)).size).toBe(rows.length);
  for (const { id } of rows) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
}

describe('foundation data', () => {
  it('starts Spike with ten neutral stats and both spring systems', () => {
    expect(Object.values(spike.stats)).toEqual(Array(10).fill(5));
    expect(spike.voicePitch).toBeGreaterThan(0);
    expect(spike.hair).toMatchObject({ chains: 3, jointsPerChain: 4 });
    expect(spike.chain.links).toBe(10);
  });

  it('has positive physics values and a speed range above maxPush', () => {
    for (const [name, value] of Object.entries(physics)) {
      expect(Number.isFinite(value), name).toBe(true);
      expect(value, name).toBeGreaterThan(0);
    }
    expect(physics.maxSpeed).toBeGreaterThan(physics.maxPush);
    expect(physics.wallrideMinAngle).toBeLessThan(physics.wallrideMaxAngle);
  });

  it('keeps the test park separate from twelve ordered career stages', () => {
    checkIds(catalog.stages);
    const [park, ...stages] = catalog.stages;
    expect(park).toMatchObject({ id: 'testpark', number: 0, letters: '', competition: false });
    expect(stages).toHaveLength(12);
    stages.forEach((stage, i) => {
      expect(stage.number).toBe(i + 1);
      expect(stage.tier).toBe(i < 6 ? 1 : 2);
      expect(stage.letters).toBe(i < 6 ? 'CAPY' : 'CAPYBARA');
      expect(stage.competition).toBe([6, 12].includes(i + 1));
      expect(stage.signatureGap?.name).toMatch(/\S/);
      expect(stage.stageTask).toMatch(/\S/);
      expect(stage.gag).toMatch(/\S/);
      expect(stage.scoreThresholds?.high).toBeGreaterThan(0);
    });
    checkIds(stages.map(stage => stage.signatureGap!));
  });

  it('gives every trick both layouts, a score and paired clip ids', () => {
    checkIds(table.tricks);
    for (const trick of table.tricks) {
      expect(trick.smartInput, trick.id).toMatch(/\S/);
      expect(trick.classicInput, trick.id).toMatch(/\S/);
      expect(trick.basePoints).toBeGreaterThan(0);
      expect(trick.spikeClip).toBe(`spike.${trick.family}.${trick.id}`);
      expect(trick.boardClip).toBe(`board.${trick.family}.${trick.id}`);
    }
  });

  it('keeps both menus in sync and marks Portuguese for review', () => {
    expect(Object.keys(pt.menu).sort()).toEqual(Object.keys(en.menu).sort());
    expect(pt.needsNativeReview).toBe(true);
    for (const menu of [en.menu, pt.menu]) {
      for (const label of Object.values(menu)) expect(label).toMatch(/\S/);
    }
  });

  it('leaves unfinished features off by default', () => {
    checkIds(features.flags);
    expect(features.flags.filter(flag => flag.enabled).map(flag => flag.id).sort()).toEqual([
      'ambience', 'captions', 'free-skate', 'gags', 'menus', 'mixer', 'sfx', 'stage-pantanal', 'tiers', 'voice',
      'assist', 'bails', 'balance', 'camera', 'chain', 'classic', 'combos', 'gaps', 'grinds', 'hair', 'hud', 'input',
      'intro-movie', 'loops', 'music', 'physics', 'rebinding', 'reduced-motion', 'specials', 'spike', 'stances',
      'stage-rio-airport','stage-neon-lounge','stage-sugarloaf','stage-amazon','stage-brasilia','stage-onsen',
      'competitions','skate-school','stage-sao-paulo','stage-copacabana','stage-morro','stage-itaipu','stage-capivarao',
      'career','goals','saves','single-session','pt-br',
      'testpark', 'title-screen', 'touch', 'tricks', 'vert', 'wallrides',
    ].sort());
  });
});
