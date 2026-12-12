// node tools/engine/capture.mjs <output.mp4> [--proof]
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const proof = process.argv.includes('--proof');
const output = process.argv[2];
if (!output) throw new Error('Specify the destination MP4 or proof directory.');
if (proof) mkdirSync(output, { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 4782, hmr: false, watch: null, strictPort: true },
  optimizeDeps: { include: ['three', 'three-mesh-bvh', 'three/addons/loaders/GLTFLoader.js',
    'three/addons/libs/meshopt_decoder.module.js', 'three/addons/utils/BufferGeometryUtils.js'] } });
await server.listen();
const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] });
let encoder;
try {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.route('**/studio.html', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await page.goto(server.resolvedUrls.local[0] + 'studio.html');
  const count = await page.evaluate(async width => {
    const { studio } = await import('./tools/engine/camera.ts');
    globalThis.studio = await studio(width);
    return globalThis.studio.count;
  }, proof ? 640 : 1920);
  if (!proof) {
    encoder = spawn(process.env.FFMPEG ?? 'ffmpeg', ['-loglevel', 'error', '-n', '-f', 'image2pipe',
      '-framerate', '30', '-vcodec', 'mjpeg', '-i', 'pipe:0', '-an', '-c:v', 'libx264', '-preset', 'medium',
      '-crf', '22', '-maxrate', '3400k', '-bufsize', '5000k', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', output], { stdio: ['pipe', 'inherit', 'inherit'] });
    await once(encoder, 'spawn');
  }
  let total = 0;
  for (let n = 0; n < count; n++) {
    const { frames, name } = await page.evaluate(async n => {
      const shot = globalThis.shot = await globalThis.studio.take(n);
      return { frames: shot.frames, name: shot.name };
    }, n);
    if (!Number.isInteger(frames)) throw new Error('Invalid shot duration');
    const samples = new Set([0, Math.floor(frames / 2), frames - 1]);
    for (let i = 0; i < frames; ++i) {
      const data = await page.evaluate(([i, expose]) => globalThis.shot.render(i, expose), [i, !proof || samples.has(i)]);
      if (errors.length) throw new Error(errors.join('\n'));
      if (!data) continue;
      const jpeg = Buffer.from(data, 'base64');
      if (proof) writeFileSync(join(output, String(total + i).padStart(4, '0') + '-' + name + '.jpg'), jpeg);
      else if (!encoder.stdin.write(jpeg)) await once(encoder.stdin, 'drain');
    }
    total += frames;
    console.log(name, total);
  }
  if (total < 1350 || total > 1800) throw new Error('Expected a 45–60 second edit');
  if (encoder) {
    encoder.stdin.end();
    const [code] = await once(encoder, 'close');
    if (code !== 0) throw new Error('FFmpeg failed');
  }
} finally {
  encoder?.stdin.destroy();
  await browser.close();
  await server.close();
}
