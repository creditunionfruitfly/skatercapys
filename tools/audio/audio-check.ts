import { checkSongs, checkEffects } from './quality.ts';

checkSongs();
console.log('Music OK. Twelve byte-identical tracks with R128 gains and pool hashes.');
const { total, files, loops, maxLufs, maxPeak, masters } = checkEffects();
console.log(`Audio OK. ${total} inventory files, ${files-total} voice and wildlife cues, ${masters} licensed layers, ${loops} loops.`);
console.log(`Maximum momentary ${maxLufs.toFixed(2)} LUFS, true peak ${maxPeak.toFixed(1)} dBTP.`);
