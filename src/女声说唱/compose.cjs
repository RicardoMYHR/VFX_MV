// Only shots 111–117. Original scene code is read in memory, never rewritten on disk.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {chromium} = require(process.env.PLAYWRIGHT_PATH ||
  'playwright');
const root = path.dirname(__dirname);
const cache = path.join(__dirname, '.cache');
const animated = process.argv[2] === 'v3';
const version = animated ? 'v3' : 'v2';
const reviewDir = path.join(cache, 'review_' + version);
const movie = path.join(__dirname, '女声说唱_五彩斑斓的黑_' + version + '.mp4');
const track = path.join(root, '三年？三行！！.mp3');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8').replace(/^\uFEFF/, '');
const [mode, ...args] = process.argv.slice(animated ? 3 : 2);
// The selected F06 shot starts at frame 332. Its first independently decodable
// V3 packet is frame 361. Render that short lead-in alone for the full cut.
const cardEntry = animated && mode === 'card-entry';
const fps = 60, first = 9437, end = 9890, count = end - first;
const hold = 371; // First frame of the original large 黑 cue (02:43.44).
const keyPoses = [19,83,133,192,222,231,279,353,371];
const indices = cardEntry ? Array.from({length:29}, (_, i) => i + 332) :
  mode === 'review' ? args.map(Number) : mode === 'layers' ? keyPoses :
  Array.from({length: count}, (_, i) => i + 1);
if (!(['film', 'review'].includes(mode) || cardEntry || (animated && mode === 'layers')) || (mode !== 'review' && args.length) ||
    !indices.length || indices.some(i => !Number.isInteger(i) || i < 1 || i > count)) {
  throw Error('Use node compose.cjs [v3] review 1 33 … 453, node compose.cjs [v3] film, or node compose.cjs v3 layers');
}
const pad = i => String(i).padStart(4, '0');
const ids = new Map();
const timeline = JSON.parse(read('全曲场景', '时轴.json'));
const csv = read('全曲场景', '分镜表.csv').trim().split(/\r?\n/);
const poses = JSON.parse(read('立绘扩充', 'manifest.json')).poses;
const range = timeline.filter(q => q.n >= 111 && q.n <= 117);
const bounds = [9437, 9493, 9546, 9603, 9658, 9708, 9768, 9890];
if (range.length !== 7) throw Error('Missing rap shots in timeline');
for (const [i, q] of range.entries()) {
  const [n, , , key, lyric, bg, , file, cast] = csv[q.n].slice(1, -1).split('","');
  if (+n !== q.n || q.key !== key || q.lyric !== lyric ||
      Math.ceil(q.start * fps) !== bounds[i] || Math.ceil(q.end * fps) !== bounds[i + 1]) {
    throw Error('Timeline changed at shot ' + q.n);
  }
  q.bg = bg;
  q.cast = cast.split(' + ');
  ids.set(bg, path.join(root, '全曲场景', file));
  for (const id of q.cast) ids.set(id, path.join(root, '立绘扩充', poses.find(m => m.id === id).file));
}
const plates = new Map();
for (const i of indices) {
  const name = pad(Math.min(i, hold)) + '.png';
  if (plates.has(name)) continue;
  const file = path.join(cache, 'plates_v2', name);
  if (!fs.existsSync(file)) throw Error('Missing Blender plate ' + file);
  plates.set(name, file);
}

// Restrict the substitutions to this copy of verse.js. Fail if the source changes.
function adaptVerse() {
  let text = read('全曲手书', 'verse.js').replace(/\r\n/g, '\n');
  function change(needle, replacement) {
    if (text.split(needle).length !== 2) throw Error('Unexpected verse.js near ' + needle.slice(0, 45));
    text = text.replace(needle, replacement);
  }
  change([
    'disc(B,cx,491,484+25*j,light?coal:linen);',
    '   ring(B,cx,491,509,light?coal:linen,1.3);',
    "   for(let i=0;i<4;i++)ring(B,cx,491,422+8*i,light?'#ffffff84':'#41415b44',1.8,t+i,t+i+.74)"
  ].join('\n'), 'drawRapPlate(n);');
  const hit = 'if(n===115||n===116){trail(p,1480,570,1,a,.39,a);';
  change(hit, hit + 'drawRapPlate(n);');
  // At maximum deflection the silver lip reaches x=855. Give the last glyph breathing room.
  change('const x=n===108?1336:', 'const x=(n===115||n===116)?460:n===108?1336:');
  const prism = 'night(B,t,1);scenic(q.bg,1.14,0,0,.37);';
  change(prism, prism + 'drawRapPlate(117);');
  const ring = 'ring(B,x,y,330+27*i+56*u,hues[i],3+i*1.2,t*(i%2?.74:-.68)+i,t*(i%2?.74:-.68)+i+3.71);';
  change(ring, 'B.save();B.globalAlpha*=.35;' + ring + 'B.restore();');
  if (animated) {
    change('portrait(id,x,top,ht*', 'rapPortrait(id,x,top,ht*');
    change('burst(F,1065,556,a,62,1,53,.65)', 'rapHit(F,window.rapIndex)');
    change("portrait('F06',1431+63*(1-u),11,1216+93*u,.008);",
      "rapPortrait('F06',1431+63*(1-u),11,1216+93*u,.008);");
  }
  return text;
}

// Runs in the original canvas compositor. Portrait, type, grain and wipes stay live
// after the final prism stops. All four circular shots use native Blender alpha.
function setupRap() {
  let bitmap, previous = -1;
  const vignette = B.createLinearGradient(0, 64, 0, 238);
  vignette.addColorStop(0, '#0d102100');
  vignette.addColorStop(.49, '#0d10218b');
  vignette.addColorStop(.73, '#0d10216a');
  vignette.addColorStop(1, '#0d102100');
  window.drawRapPlate = n => {
    B.save();
    B.imageSmoothingEnabled = true;
    B.imageSmoothingQuality = 'high';
    B.drawImage(bitmap, 0, 0, W, H);
    if (n === 117) {
      B.fillStyle = vignette;
      B.fillRect(0, 64, W, 174);
    }
    B.restore();
  };
  window.rapFrame = async (i, first, hold) => {
    const index = Math.min(i, hold);
    if (previous !== index) {
      const response = await fetch(String(index).padStart(4, '0') + '.png');
      if (!response.ok) throw Error('Error reading plate ' + index);
      const next = await createImageBitmap(await response.blob());
      if (Math.abs(next.width * 9 / 16 - next.height) > 1) throw Error('Invalid plate aspect at ' + index);
      if (bitmap) bitmap.close();
      bitmap = next;
      previous = index;
    }
    if (gl.isContextLost()) throw Error('Lost WebGL at frame ' + i);
    window.rapIndex = i;
    filmFrame((first + i - 1) / 60);
  };
}

async function encode({first, hold, count, fps, startAt = 1}) {
  if (typeof VideoEncoder === 'undefined') throw Error('WebCodecs unavailable');
  const config = {
    codec: 'avc1.64002a', width: W, height: H, framerate: fps, bitrate: 48000000,
    bitrateMode: 'variable', latencyMode: 'realtime', hardwareAcceleration: 'prefer-hardware',
    avc: {format: 'annexb'}
  };
  if (!(await VideoEncoder.isConfigSupported(config)).supported) config.hardwareAcceleration = 'no-preference';
  let failure, written = 0, chunks = [];
  const encoder = new VideoEncoder({
    output(chunk) {
      const buf = new Uint8Array(chunk.byteLength);
      chunk.copyTo(buf);
      chunks.push(buf);
      written++;
    },
    error(e) { failure = e; }
  });
  async function drain() {
    if (!chunks.length) return;
    const body = new Blob(chunks);
    chunks = [];
    if (!(await fetch('write', {method: 'POST', body})).ok) throw Error('Failed encoded output');
  }
  const stamp = i => Math.round(i * 1e6 / fps);
  try {
    encoder.configure(config);
    for (let i = 1; i <= count; i++) {
      await rapFrame(startAt + i - 1, first, hold);
      if (failure) throw failure;
      const frame = new VideoFrame(out, {timestamp: stamp(i - 1), duration: stamp(i) - stamp(i - 1)});
      try {
        encoder.encode(frame, {keyFrame: (i - 1) % 120 === 0});
      } finally { frame.close(); }
      if (encoder.encodeQueueSize > 6) await encoder.flush();
      if (chunks.length >= 20) await drain();
      if (i % 60 === 0) console.log('Frames', i, '/', count);
    }
    await encoder.flush();
    if (failure) throw failure;
    await drain();
    if (written !== count) throw Error('Encoded ' + written + ' of ' + count);
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
}

function mux(bitstream) {
  const scratch = path.join(cache, 'rap.' + version + '.partial.mp4');
  const filter = '[1:a]aresample=48000,atrim=start_sample=' + first * 800 + ':end_sample=' + end * 800 +
    ',asetpts=PTS-STARTPTS,afade=t=in:ns=192,afade=t=out:ss=' + (count * 800 - 576) + ':ns=576[a]';
  execFileSync('ffmpeg', [
    '-nostdin', '-hide_banner', '-loglevel', 'error', '-xerror', '-y',
    '-r', String(fps), '-f', 'h264', '-i', bitstream, '-i', track, '-filter_complex', filter,
    '-map', '0:v:0', '-map', '[a]', '-map_metadata', '-1', '-c:v', 'copy',
    '-bsf:v', 'h264_metadata=level=4.2', '-c:a', 'aac', '-ar', '48000', '-b:a', '320k',
    '-movflags', '+faststart', scratch
  ], {windowsHide: true, stdio: 'inherit'});
  fs.renameSync(scratch, movie);
  console.log('Saved', movie, fs.statSync(movie).size, 'bytes');
}

async function main() {
  const core = ['stage', 'type', 'cast', 'shots', 'answers', 'ink', 'kinetic']
    .map(name => read('失控吧_字幕试片', name + '.js'));
  const rigs = animated ? ['rig', 'gesture', 'punch', 'cards'].map(name =>
    fs.readFileSync(path.join(__dirname, name + '.js'), 'utf8')) : [];
  const script = [...core, read('全曲手书', 'book.js'), adaptVerse(), ...rigs].join('\n');
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true, chromiumSandbox: true,
    args: ['--enable-gpu', '--enable-webgl', '--use-angle=d3d11', '--ignore-gpu-blocklist',
      '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows', '--enable-accelerated-video-encode']
  });
  const stream = cardEntry ? path.join(root, '全曲合成', '.cache', 'card_331_360.h264') :
    path.join(cache, 'rap_' + version + '.h264');
  if (cardEntry) fs.mkdirSync(path.dirname(stream), {recursive:true});
  let fd;
  try {
    const page = await browser.newPage({viewport: {width: 1920, height: 1080}});
    page.on('pageerror', e => console.error(e));
    page.on('console', msg => { if (!/readback|ReadPixels/.test(msg.text())) console.log(msg.text()); });
    // All requests are intercepted in-process. No web server or external requests.
    const base = 'http://127.0.0.1:8157/';
    await page.route('**/*', async r => {
      const req = r.request(), url = req.url();
      if (!url.startsWith(base)) return r.abort();
      const name = url.slice(base.length);
      if (!name) return r.fulfill({contentType: 'text/html', body: '<!doctype html><meta charset="utf-8">'});
      if (name === 'write' && req.method() === 'POST' && fd !== undefined) {
        fs.writeFileSync(fd, req.postDataBuffer());
        return r.fulfill({body: 'ok'});
      }
      if (['Serif', 'Sans'].includes(name)) {
        return r.fulfill({path: 'C:/Windows/Fonts/Noto' + name + 'SC-VF.ttf', contentType: 'font/ttf'});
      }
      const file = plates.get(name) || ids.get(name);
      if (file) return r.fulfill({path: file, contentType: 'image/png'});
      return r.abort();
    });
    await page.goto(base);
    await page.addScriptTag({content: script});
    await page.evaluate(async ({names, shots}) => {
      window.timeline = shots;
      for (const [family, name] of [['Min', 'Serif'], ['Goth', 'Sans']]) {
        const font = new FontFace(family, 'url(' + name + ')', {weight: '100 900'});
        document.fonts.add(await font.load());
      }
      chars.length = 1;
      await init(Object.fromEntries(names.map(id => [id, id])));
    }, {names: [...ids.keys()], shots: range});
    await page.evaluate(setupRap);
    if (mode === 'layers') {
      for (const i of indices) {
        const parts = await page.evaluate(async ({i, first, hold}) => {
          window.rapStack = [];
          await rapFrame(i, first, hold);
          const result = [...window.rapStack, {label:'合成', layer:A.canvas}]
            .map(({label,layer}) => [label,layer.toDataURL('image/png').split(',')[1]]);
          window.rapStack = undefined;
          return result;
        }, {i, first, hold});
        const folder = path.join(__dirname, '人物分层_v3', pad(i));
        fs.mkdirSync(folder, {recursive:true});
        for (const [j,[label,png]] of parts.entries()) {
          fs.writeFileSync(path.join(folder, (j+1)+'_'+label+'.png'), Buffer.from(png, 'base64'));
        }
        console.log('Frame', i, parts.length-1, 'transparent layers');
      }
    } else if (mode === 'review') {
      fs.mkdirSync(reviewDir, {recursive: true});
      for (const i of indices) {
        const jpg = await page.evaluate(async ({i, first, hold}) => {
          await rapFrame(i, first, hold);
          return out.toDataURL('image/jpeg', .98);
        }, {i, first, hold});
        const output = path.join(reviewDir, pad(i) + '.jpg');
        fs.writeFileSync(output, Buffer.from(jpg.split(',')[1], 'base64'));
        console.log(output);
      }
    } else {
      fd = fs.openSync(stream, 'w');
      await page.evaluate(encode, {first, hold, count:indices.length, fps, startAt:indices[0]});
    }
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    await browser.close();
  }
  if (mode === 'film') mux(stream);
}
main().catch(e => { console.error(e); process.exitCode = 1; });
