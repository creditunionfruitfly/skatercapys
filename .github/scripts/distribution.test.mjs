import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { seal, unseal, verify } from './candidate.mjs';
import product from '../../package.json' with { type:'json' };
import config from '../../src-tauri/tauri.conf.json' with { type:'json' };

test('the app and web releases share a product version', () => {
  assert.equal(config.version, '../package.json');
  assert.equal(config.identifier, 'com.hubbadah.skatercapys');
  assert.equal(readFileSync('src-tauri/Cargo.toml','utf8').match(/^version = "(.+)"$/m)[1],product.version);
});
test('only the owner can unseal a complete and unmodified package', () => {
  const {publicKey,privateKey} = generateKeyPairSync('rsa',{modulusLength:3072});
  const original = Buffer.from('package fixture');
  const sealed = seal(original,publicKey);
  assert.deepEqual(unseal(sealed,privateKey),original);
  assert.throws(()=>unseal(sealed.subarray(0,-1),privateKey));
  sealed[400] ^= 1;
  assert.throws(()=>unseal(sealed,privateKey));
});
test('do not accept an unexpected format, target or pointer', () => {
  const image = Buffer.alloc(1000001);
  image.write('7f454c46',0,'hex');
  verify('linux',image);
  for (const name of ['windows','macos','android','ios','device','../android']) assert.throws(()=>verify(name,image));
  assert.throws(()=>verify('linux',image.subarray(0,50)));
});
