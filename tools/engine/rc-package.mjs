// After a clean rc-review build and rc-career replay. Use a new destination
// so an existing handoff is never silently replaced while someone is playing.
import {copyFileSync,cpSync,mkdirSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const [output,practice]=process.argv.slice(2);
assert(output&&practice,'Pass a new output directory and the rc-career practice.json');
const build=JSON.parse(readFileSync('dist/version.json','utf8'));
assert.equal(build.channel,'rc-review');
assert(!build.version.endsWith('-dirty'));
const {profile}=JSON.parse(readFileSync(practice,'utf8'));
assert.equal(profile.unlocked,12);
assert.equal(profile.stages.brasilia.goals.length,4);
assert.equal(profile.stages.onsen.goals.length,0);
assert.equal(profile.equipped,'briefcase');
const root=resolve(output);
mkdirSync(root);
cpSync('dist',resolve(root,'skatercapys'),{recursive:true});
cpSync('docs/review/rc',resolve(root,'Review'),{recursive:true});
for(const file of ['brasilia.md','onsen.md','career.md']){
  copyFileSync('docs/review/s26/'+file,resolve(root,'Review',file));
}
copyFileSync(practice,resolve(root,'Review/practice.json'));
copyFileSync('tools/engine/rc-serve.mjs',resolve(root,'Serve.mjs'));
console.log('Local review package',root,build.commit);
