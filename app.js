const $ = id => document.getElementById(id), rand = Math.random;
// Decorations
for (let i = 0; i < 70; i++) { const s = document.createElement('i'), d = 3 + rand() * 5; s.style.cssText = `left:${rand()*100}%;width:${d}px;height:${d}px;animation-duration:${7+rand()*10}s;animation-delay:-${rand()*15}s`; $('sky').append(s); }
for (let i = 0; i < 18; i++) { const s = document.createElement('b'); s.textContent = '✦'; s.style.cssText = `left:${rand()*100}%;top:${rand()*60}%;animation-delay:-${rand()*2}s`; $('sky').append(s); }
for (let i = 0; i < 16; i++) { const l = document.createElement('i'); l.style.cssText = `color:${['#C41E3A','#FFD700','#2ee59d','#5bc8ff'][i%4]};animation-delay:-${i*.4}s`; $('lights').append(l); }

// Public-domain carols as "note:beats", played by code
const SONGS = {
 'Jingle Bells': [200, 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4'],
 'Silent Night': [90, 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:6'],
 'We Wish You a Merry Christmas': [170, 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3'],
 'Deck the Halls': [140, 'G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2 G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2'],
 'O Christmas Tree': [100, 'D4:1 G4:.75 G4:.25 G4:1 A4:1 B4:.75 B4:.25 B4:1.5 B4:.5 A4:.5 B4:.5 C5:1 F#4:1 A4:1 G4:2'],
 'Good King Wenceslas': [120, 'G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2'],
 'O Come All Ye Faithful': [100, 'G4:1 G4:2 D4:1 G4:1 A4:2 D4:2 B4:1 A4:1 B4:1 C5:1 B4:2 A4:1 G4:1 G4:2 F#4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 F#4:2 E4:1.5 D4:.5 D4:4'],
 'Joy to the World': [110, 'C5:1 B4:.75 A4:.25 G4:1.5 F4:.5 E4:1 D4:1 C4:1.5 G4:.5 A4:1.5 A4:.5 B4:1.5 B4:.5 C5:3']
};
for (const n in SONGS) $('song').add(new Option(n));
const freq = n => { const [, p, sharp, o] = n.match(/([A-G])(#?)(\d)/); return 440 * 2 ** (({C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[p] + (sharp ? 1 : 0)) / 12 + (o - 4)); };

let ac, ownSong;
const audioCtx = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); return ac; };
// Schedules the carol, looping until `len` seconds
function music(len, outputs) {
  const g = audioCtx().createGain(); g.gain.value = $('vol').value; outputs.forEach(o => g.connect(o));
  if ($('song').value === 'own' && ownSong) {
    const src = ac.createBufferSource(); src.buffer = ownSong; src.loop = true; src.connect(g); src.start(); src.stop(ac.currentTime + len + .2);
    return g;
  }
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
    if (video) {
      el.playsInline = true; el.preload = 'auto';
      // Some clips (often WebM) report an unknown length until the browser seeks to the end
      el.addEventListener('loadedmetadata', () => {
        if (el.duration !== Infinity) return;
        el.addEventListener('durationchange', function known() {
          if (!isFinite(el.duration)) return;
          el.removeEventListener('durationchange', known); el.currentTime = 0; render();
        });
        el.currentTime = 1e9;
      }, { once: true });
    }
    el.addEventListener(video ? 'loadeddata' : 'load', () => idle());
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
  idle();
}
$('files').onchange = e => { add(e.target.files); e.target.value = ''; };
$('drop').ondragover = e => e.preventDefault();
$('drop').ondrop = e => { e.preventDefault(); add(e.dataTransfer.files); };

// Drawing
const cv = $('cv'), cx = cv.getContext('2d');
const flakes = Array.from({ length: 110 }, () => [rand(), rand(), 1 + rand() * 4, .04 + rand() * .1]);
const THEMES = {
  classic: { name: 'Classic', bg: '#4a0712', text: '#FFD700', edge: '#4a0712' },
  candy: { name: 'Candy cane', bg: '#8d1028', text: '#ffffff', edge: '#C41E3A' },
  lights: { name: 'Party lights', bg: '#08261d', text: '#ffffff', edge: '#0B6E4F' },
  night: { name: 'Silent night', bg: '#0b1436', text: '#dcebff', edge: '#1b2f6b' },
  card: { name: 'Photo card', bg: '#274060', text: '#C41E3A', edge: '#ffffff' }
};
const STICKERS = ['🎅', '🎄', '⛄', '🎁', '⭐', '🦌', '🔔', '🍪', '❤️', '🕯️'];
let theme = 'classic', sticker = null, placed = [];

function size() { const s = +$('res').value, [w, h] = $('shape').value === 'v' ? [720, 1280] : [1280, 720]; cv.width = Math.round(w * s); cv.height = Math.round(h * s); }
function frameArt(c, W, H, t, key) {
  const u = Math.min(W, H);
  c.save();
  if (key === 'classic') {
    c.strokeStyle = '#d9b23c'; c.lineWidth = u * .025; c.strokeRect(u*.035, u*.035, W - u*.07, H - u*.07);
    c.lineWidth = u * .006; c.strokeRect(u*.065, u*.065, W - u*.13, H - u*.13);
  } else if (key === 'candy') {
    c.lineWidth = u * .06; c.strokeStyle = '#fff'; c.strokeRect(u*.03, u*.03, W - u*.06, H - u*.06);
    c.strokeStyle = '#C41E3A'; c.setLineDash([u*.05, u*.05]); c.strokeRect(u*.03, u*.03, W - u*.06, H - u*.06);
  } else if (key === 'lights') {
    const colors = ['#ff4560', '#FFD700', '#2ee59d', '#5bc8ff'], gap = u * .11, m = u * .045;
    const spots = [];
    for (let x = m; x <= W - m; x += gap) spots.push([x, m], [x, H - m]);
    for (let y = m + gap; y <= H - m - gap; y += gap) spots.push([m, y], [W - m, y]);
    spots.forEach(([x, y], i) => { c.fillStyle = c.shadowColor = colors[i % 4]; c.shadowBlur = u * .04; c.globalAlpha = .55 + .45 * Math.abs(Math.sin(t * 3 + i)); c.beginPath(); c.arc(x, y, u * .018, 0, 7); c.fill(); });
  } else if (key === 'night') {
    c.strokeStyle = '#cfe0ff'; c.lineWidth = u * .008; c.strokeRect(u*.04, u*.04, W - u*.08, H - u*.08);
    c.fillStyle = '#FFD700'; c.font = `${u * .09}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x, y] of [[.1, u*.1], [.9, u*.1]]) c.fillText('✦', x * W, y);
  } else {
    const m = u * .05, bottom = H * .17;
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, m); c.fillRect(0, 0, m, H); c.fillRect(W - m, 0, m, H); c.fillRect(0, H - bottom, W, bottom);
  }
  c.restore();
}
function decorate(c, W, H, t, caption, key, framed) {
  const th = THEMES[key], u = Math.min(W, H), fall = $('fall').value;
  if (fall) {
    c.save(); c.textAlign = 'center'; c.fillStyle = { snow: '#fffd', stars: '#FFD700', hearts: '#ff6b81' }[fall];
    flakes.forEach(([x, y, r, v], i) => {
      const px = (x + Math.sin(t + y*9) * .02) * W, py = ((y + t*v) % 1) * H, rad = r * u / 720;
      if (fall === 'snow') { c.beginPath(); c.arc(px, py, rad, 0, 7); c.fill(); }
      else if (i % 3 === 0) { c.font = `${rad * 6}px serif`; c.fillText(fall === 'stars' ? '✦' : '♥', px, py); }
    });
    c.restore();
  }
  if (framed) frameArt(c, W, H, t, key);
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000';
  for (const p of placed) { c.font = `${u * (p.z || .15)}px serif`; c.fillText(p.s, p.x * W, p.y * H); }
  c.restore();
  if (caption) {
    const card = framed && key === 'card', fs = u * (card ? .075 : .1);
    c.save(); c.font = `700 ${fs}px 'Mountains of Christmas', cursive`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lines = ['']; for (const word of caption.split(' ')) { const test = (lines.at(-1) + ' ' + word).trim(); if (c.measureText(test).width > W * .82 && lines.at(-1)) lines.push(word); else lines[lines.length-1] = test; }
    c.lineWidth = fs * .18; c.strokeStyle = th.edge; c.lineJoin = 'round'; c.fillStyle = th.text;
    const base = card ? H * .915 + (lines.length - 1) * fs * .55 : H * .82;
    lines.forEach((l, i) => { const y = base - (lines.length - 1 - i) * fs * 1.1; c.strokeText(l, W/2, y, W*.86); c.fillText(l, W/2, y, W*.86); });
    c.restore();
  }
}
function draw(el, p, t, dur, caption) {
  const W = cv.width, H = cv.height, w = el && (el.videoWidth || el.naturalWidth), h = el && (el.videoHeight || el.naturalHeight);
  cx.fillStyle = THEMES[theme].bg; cx.fillRect(0, 0, W, H);
  if (w) {
    const put = (s, a) => { cx.globalAlpha = a; cx.drawImage(el, (W - w*s)/2, (H - h*s)/2, w*s, h*s); cx.globalAlpha = 1; };
    put(Math.max(W/w, H/h) * 1.1, .35); put(Math.min(W/w, H/h) * (el.videoWidth ? 1 : 1 + .06 * p), 1);
  }
  const look = $('look').value;
  if (look) {
    cx.globalCompositeOperation = look === 'bw' ? 'saturation' : 'soft-light';
    cx.fillStyle = { bw: '#888', warm: '#ff8a1e', frost: '#4aa8ff' }[look]; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over';
  }
  decorate(cx, W, H, t, caption, theme, $('frame').checked);
  if ($('fade').checked && dur) { const a = 1 - Math.min(1, t / .4, (dur - t) / .4); if (a > 0) { cx.fillStyle = `rgba(0,0,0,${a})`; cx.fillRect(0, 0, W, H); } }
}
// Still picture shown while editing
function idle() { if (!busy) draw(items[0]?.el, 0, 1, 0, $('title').value); }
function swatches() {
  for (const b of $('themes').children) {
    const c = b.firstChild.getContext('2d'), key = b.dataset.key;
    c.fillStyle = THEMES[key].bg; c.fillRect(0, 0, 120, 150);
    frameArt(c, 120, 150, 1, key);
    c.font = "700 30px 'Mountains of Christmas', cursive"; c.textAlign = 'center'; c.fillStyle = THEMES[key].text; c.fillText('Joy', 60, key === 'card' ? 144 : 85);
    b.ariaPressed = key === theme;
  }
}
for (const key in THEMES) {
  const b = document.createElement('button'), c = document.createElement('canvas');
  b.type = 'button'; b.dataset.key = key; c.width = 120; c.height = 150;
  b.append(c, THEMES[key].name); b.onclick = () => { theme = key; swatches(); idle(); }; $('themes').append(b);
}
for (const s of STICKERS) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.ariaPressed = false;
  b.onclick = () => { sticker = sticker === s ? null : s; for (const x of $('stickers').children) x.ariaPressed = x.textContent === sticker; };
  $('stickers').append(b);
}
cv.onclick = e => {
  if (busy || !sticker) return;
  const r = cv.getBoundingClientRect();
  placed.push({ s: sticker, z: +$('stickerSize').value, x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }); idle();
};
$('undo').onclick = () => { placed.pop(); idle(); };
$('clear').onclick = () => { placed = []; idle(); };
for (const id of ['title', 'look', 'fall', 'frame']) $(id).addEventListener('input', () => idle());
$('shape').onchange = $('res').onchange = () => { if (!busy) { size(); idle(); } };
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
  const controls = document.querySelectorAll('main input, main select, main button:not(#stop)');
  controls.forEach(c => c.disabled = true);
  $('stop').hidden = false; $('bar').hidden = false; $('result').hidden = true; $('again').hidden = true; $('out').pause();
  // Keep the Cancel button and progress bar on screen, not just the preview
  $('status').scrollIntoView({ block: 'end', behavior: 'smooth' });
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
  idle();
}
function finish(blob) {
  if (!blob.size) throw new Error('empty recording');
  const name = `christmas-video-${Date.now()}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
  file = new File([blob], name, { type: blob.type.split(';')[0] });
  if ($('dl').href) URL.revokeObjectURL($('dl').href);
  $('out').src = $('dl').href = URL.createObjectURL(file); $('dl').download = name;
  $('share').hidden = !navigator.canShare?.({ files: [file] });
  $('pick').hidden = !window.showSaveFilePicker;
  draw(items[0].el, 0, 1, 0, $('title').value); $('out').poster = cv.toDataURL('image/jpeg', .8);
  if ($('share').hidden) $('saveHelp').textContent = 'Saved videos go to your Downloads folder. If nothing happens, open this page in Chrome and make the video again.';
  openResult();
  if (!inApp) $('dl').click(); // try to save straight away
}
function openResult() { $('result').hidden = false; $('again').hidden = true; $('dl').focus(); }
$('close').onclick = () => { $('result').hidden = true; $('again').hidden = false; $('out').pause(); };
$('again').onclick = openResult;
$('pick').onclick = async () => {
  try {
    const handle = await showSaveFilePicker({ suggestedName: file.name });
    const w = await handle.createWritable(); await w.write(file); await w.close();
    $('saveHelp').textContent = 'Saved.';
  } catch (e) { if (e.name !== 'AbortError') $('saveHelp').textContent = 'That did not work here. Try Save video or Share or send.'; }
};
function stopPlay() { playing?.disconnect(); playing = null; $('play').textContent = 'Play music'; }
$('play').onclick = () => { if (playing) return stopPlay(); playing = music(60, [audioCtx().destination]); $('play').textContent = 'Stop music'; };
$('song').onchange = stopPlay;
$('ownFile').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  stopPlay();
  try {
    if (f.size > 30e6) throw new Error('too big');
    ownSong = await audioCtx().decodeAudioData(await f.arrayBuffer());
    $('song').querySelector('[value=own]')?.remove();
    $('song').add(new Option(`My song: ${f.name}`, 'own', true, true));
    status('Your song is ready.');
  } catch { status('That song can’t be used. Try an MP3 or M4A under 30 MB.'); }
};
$('vol').oninput = () => { if (playing) playing.gain.value = $('vol').value; };
$('preview').onclick = () => run(false);
$('make').onclick = () => run(true);
$('stop').onclick = () => cancel = true;
$('share').onclick = () => navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') $('saveHelp').textContent = 'Sharing did not work here. Try Save video.'; });

// Warn early where downloads tend to fail silently
const inApp = /; wv\)|FBAN|FBAV|FB_IAB|Instagram|Snapchat|TikTok|musical_ly|Line\//i.test(navigator.userAgent);
const local = ['file:', 'content:'].includes(location.protocol);
if (inApp || local) {
  $('warn').hidden = false;
  $('warnText').textContent = local ? 'This page was opened as a file, so saving may not work. Put it online first (see README).' : 'This app’s browser may not save videos. Open this page in Chrome before you start.';
  if (inApp && /Android/.test(navigator.userAgent) && !local) { $('openChrome').hidden = false; $('openChrome').href = `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end`; }
  $('copy').hidden = local;
}
$('copy').onclick = () => navigator.clipboard.writeText(location.href).then(() => $('copy').textContent = 'Link copied', () => $('copy').textContent = location.href);

// Countdown, rolling on to next year's Christmas after the 25th
const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
let xmas = new Date(now.getFullYear(), 11, 25); if (today > xmas) xmas = new Date(now.getFullYear() + 1, 11, 25);
const days = Math.round((xmas - today) / 864e5);
$('countdown').textContent = days === 0 ? 'Merry Christmas!' : days === 1 ? 'Christmas is tomorrow!' : `${days} days until Christmas`;

// Remember words and settings between visits (photos and songs are never stored)
const KEEP = ['title', 'ending', 'shape', 'secs', 'fall', 'look', 'res', 'vol', 'stickerSize', 'song', 'fade', 'frame', 'clipSound'];
const STORE = 'christmas-video-maker';
function saveSettings() {
  const s = { theme };
  for (const id of KEEP) { const el = $(id); s[id] = el.type === 'checkbox' ? el.checked : el.value; }
  if (s.song === 'own') delete s.song;
  try { localStorage.setItem(STORE, JSON.stringify(s)); } catch {}
}
try {
  const s = JSON.parse(localStorage.getItem(STORE)) || {};
  for (const id of KEEP) {
    const el = $(id); if (!(id in s)) continue;
    if (el.type === 'checkbox') el.checked = !!s[id];
    else if (el.tagName !== 'SELECT' || [...el.options].some(o => o.value === s[id])) el.value = s[id];
  }
  if (s.theme in THEMES) theme = s.theme;
} catch {}
for (const id of KEEP) { $(id).addEventListener('change', saveSettings); $(id).addEventListener('input', saveSettings); }
$('themes').addEventListener('click', saveSettings);
size(); render(); swatches();
document.fonts.load("700 40px 'Mountains of Christmas'").then(() => { swatches(); idle(); }).catch(() => {});
