import { readFileSync } from 'node:fs';
import { validateMusic, validateEffects } from './validate.ts';

const read = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));
validateMusic(read('audio/music/tracks.json'));
console.log('Soundtrack OK. Twelve songs, Track 01 for intro and title.');
const { total, delivered } = validateEffects(read('audio/sfx/manifest.json'));
console.log(`Inventory OK. ${total} files, ${delivered} delivered, ${total-delivered} planned.`);
