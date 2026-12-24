const $ = id => document.getElementById(id), rand = Math.random;
// Decorations
for (let i = 0; i < 70; i++) { const s = document.createElement('i'), d = 3 + rand() * 5; s.style.cssText = `left:${rand()*100}%;width:${d}px;height:${d}px;animation-duration:${7+rand()*10}s;animation-delay:-${rand()*15}s`; $('sky').append(s); }
for (let i = 0; i < 18; i++) { const s = document.createElement('b'); s.textContent = '✦'; s.style.cssText = `left:${rand()*100}%;top:${rand()*60}%;animation-delay:-${rand()*2}s`; $('sky').append(s); }
for (const x of ['left:1%', 'right:1%']) { const t = document.createElement('div'); t.className = 'tree'; t.style.cssText = x; $('sky').append(t); }
for (let i = 0; i < 16; i++) { const l = document.createElement('i'); l.style.cssText = `color:${['#C41E3A','#FFD700','#2ee59d','#5bc8ff'][i%4]};animation-delay:-${i*.4}s`; $('lights').append(l); }

// Public-domain carols as "note:beats", played by code
const SONGS = {
 'Jingle Bells': [200, 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4'],
 'Silent Night': [90, 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:6'],
 'We Wish You a Merry Christmas': [170, 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3'],
 'Deck the Halls': [140, 'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2'],
 'Joy to the World': [110, 'C5:1 B4:.75 A4:.25 G4:1.5 F4:.5 E4:1 D4:1 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:3']
};
for (const n in SONGS) $('song').add(new Option(n));
const freq = n => { const [, p, sharp, o] = n.match(/([A-G])(#?)(\d)/); return 440 * 2 ** (({C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[p] + (sharp ? 1 : 0)) / 12 + (o - 4)); };

let ac;
const audioCtx = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); return ac; };
// Schedules the carol, looping until `len` seconds
function music(len, outputs) {
  const g = audioCtx().createGain(); g.gain.value = $('vol').value; outputs.forEach(o => g.connect(o));
  const [bpm, text] = SONGS[$('song').value], notes = text.split(' ').map(x => x.split(':'));
  let t = ac.currentTime + .1; const end = t + len;
  for (let i = 0; t < end; i++) {
    const [n, b] = notes[i % notes.length], d = b * 60 / bpm;
    [[1, .25, 'triangle'], [2, .07, 'sine']].forEach(([m, v, type]) => {
      const o = ac.createOscillator(), e = ac.createGain(); o.type = type; o.frequency.value = freq(n) * m;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .015); e.gain.exponentialRampToValueAtTime(.001, t + d + .15);
      o.connect(e).connect(g); o.start(t); o.stop(t + d + .2);
    });
    t += d; if (i % notes.length === notes.length - 1) t += .5;
  }
  return g;
}

// Media
let items = [], busy = false, cancel = false, playing, file;
const status = m => $('status').textContent = m;
function add(files) {
  if (busy) return;
  const bad = [];
  for (const f of files) {
    const video = f.type.startsWith('video'), total = items.reduce((a, i) => a + i.size, 0);
    if (!(video || f.type.startsWith('image')) || f.size > 50e6 || total + f.size > 200e6) { bad.push(f.name); continue; }
    const url = URL.createObjectURL(f), el = document.createElement(video ? 'video' : 'img');
    const item = { el, url, video, name: f.name, size: f.size };
    el.onerror = () => { remove(item); status(`${f.name} can’t be opened in this browser. Try a JPG, PNG or MP4.`); };
    if (video) { el.playsInline = true; el.preload = 'auto'; }
    el.src = url; items.push(item);
  }
  render(); if (bad.length) status(`Skipped ${bad.join(', ')}. Limit is 50 MB per file, 200 MB in total, photos and videos only.`);
}
function remove(item) { items = items.filter(i => i !== item); URL.revokeObjectURL(item.url); render(); }
function render() {
  $('list').replaceChildren(...items.map((it, i) => {
    const li = document.createElement('li'), thumb = document.createElement(it.video ? 'video' : 'img'), name = document.createElement('span');
    thumb.src = it.url + (it.video ? '#t=0.1' : ''); thumb.muted = true; name.textContent = it.name;
    if (it.video) it.el.onloadedmetadata = () => { if (isFinite(it.el.duration)) name.textContent = `${it.name} (${Math.round(it.el.duration)}s)`; };
    if (it.video && it.el.readyState) it.el.onloadedmetadata();
    li.append(thumb, name);
    for (const [label, aria, fn] of [['↑','Move up', () => i && ([items[i-1], items[i]] = [items[i], items[i-1]], render())], ['↓','Move down', () => i < items.length-1 && ([items[i+1], items[i]] = [items[i], items[i+1]], render())], ['✕','Remove', () => remove(it)]]) {
      const b = document.createElement('button'); b.textContent = label; b.ariaLabel = aria; b.onclick = () => busy || fn(); li.append(b);
    }
    return li;
  }));
  $('preview').disabled = $('make').disabled = !items.length;
  status(items.length ? `${items.length} item(s) ready.` : 'Add at least one photo or video to begin.');
}
$('files').onchange = e => { add(e.target.files); e.target.value = ''; };
$('drop').ondragover = e => e.preventDefault();
$('drop').ondrop = e => { e.preventDefault(); add(e.dataTransfer.files); };

// Drawing
const cv = $('cv'), cx = cv.getContext('2d');
const flakes = Array.from({ length: 110 }, () => [rand(), rand(), 1 + rand() * 4, .04 + rand() * .1]);
function size() { const s = +$('res').value, [w, h] = $('shape').value === 'v' ? [720, 1280] : [1280, 720]; cv.width = Math.round(w * s); cv.height = Math.round(h * s); }
$('shape').onchange = $('res').onchange = () => { if (!busy) size(); };
function draw(el, p, t, dur, caption) {
  const W = cv.width, H = cv.height, w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
  cx.fillStyle = '#08261d'; cx.fillRect(0, 0, W, H);
  if (w) {
    const put = (s, a) => { cx.globalAlpha = a; cx.drawImage(el, (W - w*s)/2, (H - h*s)/2, w*s, h*s); cx.globalAlpha = 1; };
    put(Math.max(W/w, H/h) * 1.1, .35); put(Math.min(W/w, H/h) * (el.videoWidth ? 1 : 1 + .06 * p), 1);
  }
  const look = $('look').value;
  if (look) {
    cx.globalCompositeOperation = look === 'bw' ? 'saturation' : 'soft-light';
    cx.fillStyle = { bw: '#888', warm: '#ff8a1e', frost: '#4aa8ff' }[look]; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over';
  }
  if ($('snow').checked) { cx.fillStyle = '#fffd'; for (const [x, y, r, v] of flakes) { cx.beginPath(); cx.arc((x + Math.sin(t + y*9) * .02) * W, ((y + t*v) % 1) * H, r, 0, 7); cx.fill(); } }
  if (caption) {
    const fs = Math.min(W, H) * .1; cx.font = `700 ${fs}px 'Mountains of Christmas', cursive`; cx.textAlign = 'center';
    const lines = ['']; for (const word of caption.split(' ')) { const test = (lines.at(-1) + ' ' + word).trim(); if (cx.measureText(test).width > W * .85 && lines.at(-1)) lines.push(word); else lines[lines.length-1] = test; }
    cx.lineWidth = fs * .15; cx.strokeStyle = '#4a0712'; cx.lineJoin = 'round'; cx.fillStyle = '#FFD700';
    lines.forEach((l, i) => { const y = H * .82 - (lines.length - 1 - i) * fs * 1.15; cx.strokeText(l, W/2, y, W*.9); cx.fillText(l, W/2, y, W*.9); });
  }
  if ($('frame').checked) { cx.strokeStyle = '#d9b23c'; cx.lineWidth = W * .015; cx.strokeRect(W*.025, W*.025, W*.95, H - W*.05); }
  if ($('fade').checked) { const a = 1 - Math.min(1, t / .4, (dur - t) / .4); if (a > 0) { cx.fillStyle = `rgba(0,0,0,${a})`; cx.fillRect(0, 0, W, H); } }
}
const lengthOf = it => it.video ? (isFinite(it.el.duration) ? it.el.duration : 10) : +$('secs').value;

async function run(record) {
  if (busy || !items.length) return;
  busy = true; cancel = false; stopPlay();
  const ctx = audioCtx(), dest = ctx.createMediaStreamDestination(), outs = record ? [ctx.destination, dest] : [ctx.destination];
  // Unlock video playback while still inside the tap (needed on iPhone)
  for (const it of items) if (it.video) {
    it.node ||= ctx.createMediaElementSource(it.el); it.node.disconnect();
    if ($('clipSound').checked) outs.forEach(o => it.node.connect(o));
    it.el.play().then(() => it.el.pause()).catch(() => {});
  }
  const controls = document.querySelectorAll('input,select,#preview,#make,#play,li button');
  controls.forEach(c => c.disabled = true);
  $('stop').hidden = false; $('bar').hidden = false; $('result').hidden = true;
  let gain, rec, lock, chunks = [];
  try {
    await document.fonts.load("700 40px 'Mountains of Christmas'").catch(() => {});
    size();
    const total = Math.min(180, items.reduce((a, i) => a + lengthOf(i), 0));
    lock = await navigator.wakeLock?.request('screen').catch(() => null);
    if (record) {
      const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mime = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
      rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5e6 });
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    }
    gain = music(total, outs); rec?.start(1000);
    let done = 0;
    for (let i = 0; i < items.length && done < total && !cancel; i++) {
      const it = items[i], dur = Math.min(lengthOf(it), total - done);
      if (it.video) { it.el.currentTime = 0; await it.el.play(); }
      const caption = i === 0 ? $('title').value : i === items.length - 1 ? $('ending').value : '';
      const start = performance.now();
      await new Promise(next => (function tick() {
        const t = (performance.now() - start) / 1000;
        if (t >= dur || cancel) return next();
        // With one item, show the greeting first and the closing message second
        const text = items.length === 1 && t > dur / 2 ? $('ending').value : caption;
        draw(it.el, t / dur, t, dur, text);
        $('bar').value = (done + t) / total;
        status(`${record ? 'Recording' : 'Previewing'} ${Math.round(done + t)}s of ${Math.round(total)}s. Keep this tab open.`);
        requestAnimationFrame(tick);
      })());
      if (it.video) it.el.pause();
      done += dur;
    }
    if (rec) {
      await new Promise(r => { rec.onstop = r; rec.stop(); });
      if (!cancel) finish(new Blob(chunks, { type: rec.mimeType }));
    }
    status(cancel ? 'Cancelled.' : record ? 'Your video is ready.' : 'Preview finished.');
  } catch (e) {
    console.error(e); if (rec?.state === 'recording') rec.stop();
    status('The video could not be made. Try the latest Chrome or Safari, 480p, or fewer video clips.');
  }
  gain?.disconnect(); items.forEach(i => i.video && i.el.pause()); lock?.release();
  controls.forEach(c => c.disabled = false); $('stop').hidden = $('bar').hidden = true; busy = false;
}
function finish(blob) {
  const name = `christmas-video-${Date.now()}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
  file = new File([blob], name, { type: blob.type.split(';')[0] });
  URL.revokeObjectURL($('out').src);
  $('out').src = $('dl').href = URL.createObjectURL(blob); $('dl').download = name;
  $('result').hidden = false; $('share').hidden = !navigator.canShare?.({ files: [file] });
  $('dl').click();
}
function stopPlay() { playing?.disconnect(); playing = null; $('play').textContent = 'Play carol'; }
$('play').onclick = () => { if (playing) return stopPlay(); playing = music(60, [audioCtx().destination]); $('play').textContent = 'Stop carol'; };
$('song').onchange = stopPlay;
$('vol').oninput = () => { if (playing) playing.gain.value = $('vol').value; };
$('preview').onclick = () => run(false);
$('make').onclick = () => run(true);
$('stop').onclick = () => cancel = true;
$('share').onclick = () => navigator.share({ files: [file] }).catch(() => {});
render();
