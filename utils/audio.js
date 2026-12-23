/**
 * 多引擎钢琴音频管理（按优先级自动选择）：
 * 1) wx.createWebAudioContext   微信原生实时合成
 * 2) globalThis.AudioContext    预览器 / H5 运行时实时合成
 * 3) wx.createInnerAudioContext 本地 wav 文件播放（兼容方法/属性两种回调写法）
 * 全部失败时不抛错，并返回诊断信息供 UI 提示。
 */
const music = require('./music');
const MAX_POOL = 10;
let pool = {};
let enabled = true;
let previewTimers = [];
let errorNotified = false;
let wxWebCtx = null;
let wxWebTried = false;
let browserCtx = null;
let browserTried = false;
let lastError = '';

function setEnabled(value) {
  enabled = !!value;
}

function notifyError(msg) {
  lastError = msg || '';
  if (errorNotified) return;
  errorNotified = true;
  try {
    wx.showToast({ title: '音频播放异常，请在微信中打开', icon: 'none' });
  } catch (e) {}
}

function bindCallback(ctx, name, cb) {
  try {
    if (typeof ctx[name] === 'function') {
      ctx[name](cb);
    } else {
      ctx[name] = cb;
    }
  } catch (e) {}
}

/** 统一合成钢琴音：基频 + 泛音 + 快速起音与自然衰减 */
function synth(ctx, note, duration, waveType) {
  const freq = music.noteFrequency(note);
  const now = typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
  const dur = duration || 0.34;
  try {
    const master = ctx.createGain();
    master.connect(ctx.destination);
    try {
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.42, now + 0.006);
      master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    } catch (e) {
      try { master.gain.value = 0.4; } catch (e2) {}
    }
    const partials = [
      [1, 0.68, waveType || 'sine'],
      [2, 0.22, 'triangle'],
      [3, 0.07, 'sine']
    ];
    let started = 0;
    partials.forEach(function (p) {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = p[2];
        if (osc.frequency && typeof osc.frequency.setValueAtTime === 'function') {
          osc.frequency.setValueAtTime(freq * p[0], now);
        } else {
          osc.frequency = freq * p[0];
        }
        try { gain.gain.value = p[1]; } catch (e) {}
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        if (typeof osc.stop === 'function') osc.stop(now + dur + 0.02);
        started++;
      } catch (e) {}
    });
    if (started === 0) return false;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try { ctx.resume(); } catch (e) {}
    }
    return true;
  } catch (e) {
    lastError = 'synth: ' + (e && e.message ? e.message : String(e));
    return false;
  }
}

function getWxWebContext() {
  if (wxWebTried) return wxWebCtx;
  wxWebTried = true;
  try {
    if (typeof wx !== 'undefined' && typeof wx.createWebAudioContext === 'function') {
      const ctx = wx.createWebAudioContext();
      if (ctx && typeof ctx.createOscillator === 'function' && typeof ctx.createGain === 'function') {
        wxWebCtx = ctx;
        if (typeof ctx.resume === 'function') {
          try { ctx.resume(); } catch (e) {}
        }
      }
    }
  } catch (e) {
    lastError = 'wxWebAudio: ' + (e && e.message ? e.message : String(e));
  }
  return wxWebCtx;
}

function getBrowserContext() {
  if (browserTried) return browserCtx;
  browserTried = true;
  try {
    const g = typeof globalThis !== 'undefined' ? globalThis : {};
    const AC = g.AudioContext || g.webkitAudioContext;
    if (typeof AC === 'function') {
      const ctx = new AC();
      if (ctx && typeof ctx.createOscillator === 'function') {
        browserCtx = ctx;
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          try { ctx.resume(); } catch (e) {}
        }
      }
    }
  } catch (e) {
    lastError = 'browserAudio: ' + (e && e.message ? e.message : String(e));
  }
  return browserCtx;
}

function playSynth(note, duration, waveType) {
  const ctx = getWxWebContext() || getBrowserContext();
  if (!ctx) return false;
  return synth(ctx, note, duration, waveType);
}

function getPlayer(name) {
  if (!pool[name]) {
    try {
      const keys = Object.keys(pool);
      if (keys.length >= MAX_POOL) {
        const oldest = keys[0];
        try { pool[oldest].stop(); pool[oldest].destroy(); } catch (e) {}
        delete pool[oldest];
      }
      const ctx = wx.createInnerAudioContext();
      if (!ctx) return null;
      ctx.src = '/assets/audio/' + name + '.wav';
      try { ctx.obeyMuteSwitch = false; } catch (e) {}
      bindCallback(ctx, 'onCanplay', function () { ctx._ready = true; });
      bindCallback(ctx, 'onError', function () {
        ctx._ready = false;
        notifyError('file error: ' + name);
      });
      pool[name] = ctx;
    } catch (e) {
      lastError = 'innerAudio: ' + (e && e.message ? e.message : String(e));
      return null;
    }
  }
  return pool[name];
}

function playFile(name) {
  const player = getPlayer(name);
  if (!player) return false;
  try { player.stop(); } catch (e) {}
  try { if (typeof player.seek === 'function') player.seek(0); } catch (e) {}
  try { player.play(); } catch (e) {}
  if (!player._ready) {
    setTimeout(function () {
      if (!player._ready) {
        try { player.play(); } catch (e) {}
      }
    }, 250);
  }
  return true;
}

function preload(notes) {
  if (getWxWebContext() || getBrowserContext()) return;
  (notes || []).forEach(function (note) {
    const p = getPlayer('note_' + music.noteSafe(note));
    if (p && typeof p.load === 'function') {
      try { p.load(); } catch (e) {}
    }
  });
}

function playNote(note, force) {
  if (!enabled && !force) return false;
  if (!note || note === '-') return false;
  if (playSynth(note, 0.34)) return true;
  return playFile('note_' + music.noteSafe(note));
}

function playHit(combo, songId, hitIndex) {
  if (!enabled) return;
  const list = music.getPlayableNotes(songId || 'free');
  const idx = typeof hitIndex === 'number' ? hitIndex : Math.max(0, (combo || 1) - 1);
  const note = list[((idx % list.length) + list.length) % list.length];
  playNote(note);
  return note;
}

function playMiss() {
  if (!enabled) return;
  if (!playSynth('G3', 0.28, 'sawtooth')) playFile('miss');
}

function playStart() {
  if (!enabled) return;
  if (!playSynth('E5', 0.22)) playFile('start');
}

function stopPreview() {
  previewTimers.forEach(function (id) { clearTimeout(id); });
  previewTimers = [];
}

function playNoteList(notes, limit, force) {
  stopPreview();
  const list = (notes || []).slice(0, limit || 16);
  list.forEach(function (note, idx) {
    const id = setTimeout(function () {
      playNote(note, force);
    }, idx * 230);
    previewTimers.push(id);
  });
  return list.length;
}

function playPreview(songId) {
  return playNoteList(music.getPlayableNotes(songId), 14, true);
}

function stopAll() {
  stopPreview();
  Object.keys(pool).forEach(function (key) {
    try { pool[key].stop(); } catch (e) {}
  });
}

/** 播放测试音，返回引擎标识：webaudio / browser / file / none */
function testSound() {
  const played = playNote('C5', true);
  if (!played) return 'none';
  if (getWxWebContext()) return 'webaudio';
  if (getBrowserContext()) return 'browser';
  return 'file';
}

/** 只探测可用引擎，不发声 */
function detectEngine() {
  if (getWxWebContext()) return 'webaudio';
  if (getBrowserContext()) return 'browser';
  if (getPlayer('note_C5')) return 'file';
  return 'none';
}

function describeEngine(engine) {
  const labels = {
    webaudio: '已播放测试音 · 微信音频',
    browser: '已播放测试音 · 预览器音频',
    file: '已播放测试音 · 文件音频',
    none: '预览器无音频接口，请在微信中打开'
  };
  return labels[engine] || labels.none;
}

function getDiagnostics() {
  return {
    engine: testSound(),
    wxWebAudio: !!getWxWebContext(),
    browserAudio: !!getBrowserContext(),
    innerAudio: typeof wx !== 'undefined' && typeof wx.createInnerAudioContext === 'function',
    lastError: lastError
  };
}

function vibrate(enable, type) {
  if (!enable) return;
  try {
    wx.vibrateShort({ type: type || 'light' });
  } catch (e) {
    try { wx.vibrateShort(); } catch (e2) {}
  }
}

module.exports = {
  setEnabled: setEnabled,
  preload: preload,
  playNote: playNote,
  playHit: playHit,
  playMiss: playMiss,
  playStart: playStart,
  playPreview: playPreview,
  playNoteList: playNoteList,
  stopPreview: stopPreview,
  stopAll: stopAll,
  testSound: testSound,
  detectEngine: detectEngine,
  describeEngine: describeEngine,
  getDiagnostics: getDiagnostics,
  vibrate: vibrate
};
