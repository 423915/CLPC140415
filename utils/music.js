/**
 * 曲目与音高定义：每次命中黑块按曲目顺序弹出一个音符，
 * 连续点击即可「弹」出完整旋律；'-' 表示休止（不发声但仍推进旋律）。
 */
const FREE_SCALE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];

const SONGS = [
  {
    id: 'twinkle',
    name: '小星星',
    desc: '最易上手的入门旋律',
    notes: [
      'C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', '-',
      'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4', '-',
      'G4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', '-',
      'G4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', '-',
      'C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', '-',
      'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'
    ]
  },
  {
    id: 'tiantian',
    name: '天天',
    desc: '陶喆 · 主歌副歌简化旋律',
    notes: [
      'G4', 'F#4', 'G4', 'F#4', 'G4', 'F#4', 'G4', '-',
      'E4', 'D#4', 'E4', 'D#4', 'E4', 'D#4', 'E4', '-',
      'F4', 'F4', 'G4', 'A4', 'G4', 'E4', 'D4', '-',
      'G4', 'F#4', 'G4', 'F#4', 'G4', 'F#4', 'G4', '-',
      'E4', 'D#4', 'E4', 'D#4', 'E4', 'D#4', 'E4', '-',
      'F4', 'G4', 'A4', 'G4', 'E4', 'D4', 'C4', '-',
      'E4', 'E5', 'D5', 'C5', 'B4', 'C5', 'A4', '-',
      'G4', 'A4', 'B4', 'C5', 'B4', 'A4', 'G4', '-',
      'F4', 'F4', 'G4', 'A4', 'C5', 'B4', 'G4', '-',
      'A4', 'G4', 'F4', 'E4', 'D4', 'G4', '-',
      'C5', 'C5', 'B4', 'A4', 'G4', 'A4', 'C5', '-',
      'F4', 'F4', 'G4', 'A4', 'C5', 'B4', 'A4', '-',
      'F4', 'G4', 'A4', 'C5', 'A4', 'G4', 'F4', 'E4',
      'D4', 'E4', 'F4', 'G4', 'C5'
    ]
  },
  {
    id: 'ode',
    name: '欢乐颂',
    desc: '贝多芬第九交响曲主题',
    notes: [
      'E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4',
      'C4', 'C4', 'D4', 'E4', 'E4', '-', 'D4', 'D4', '-',
      'E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4',
      'C4', 'C4', 'D4', 'E4', 'D4', '-', 'C4', 'C4', '-'
    ]
  },
  {
    id: 'canon',
    name: '卡农',
    desc: '帕赫贝尔经典旋律片段',
    notes: [
      'E5', 'D5', 'C5', 'B4', 'A4', 'G4', 'A4', 'B4',
      'C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4',
      'E5', 'D5', 'C5', 'B4', 'A4', 'G4', 'A4', 'B4',
      'C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4'
    ]
  },
  {
    id: 'birthday',
    name: '生日快乐',
    desc: '聚会必备的欢快曲调',
    notes: [
      'G4', 'G4', 'A4', 'G4', 'C5', 'B4', '-',
      'G4', 'G4', 'A4', 'G4', 'D5', 'C5', '-',
      'G4', 'G4', 'G5', 'E5', 'C5', 'B4', 'A4', '-',
      'F5', 'F5', 'E5', 'C5', 'D5', 'C5'
    ]
  },
  {
    id: 'alice',
    name: '致爱丽丝',
    desc: '钢琴名曲开头段落',
    notes: [
      'E5', 'D#5', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'A4', '-',
      'C4', 'E4', 'A4', 'B4', '-', 'E4', 'G#4', 'B4', 'C5', '-',
      'E4', 'E5', 'D#5', 'E5', 'D#5', 'E5', 'B4', 'D5', 'C5', 'A4'
    ]
  },
  {
    id: 'two_tigers',
    name: '两只老虎',
    desc: '轻快熟悉的童谣',
    notes: [
      'C4', 'D4', 'E4', 'C4', 'C4', 'D4', 'E4', 'C4',
      'E4', 'F4', 'G4', '-', 'E4', 'F4', 'G4', '-',
      'G4', 'A4', 'G4', 'F4', 'E4', 'C4', '-',
      'G4', 'A4', 'G4', 'F4', 'E4', 'C4', '-',
      'C4', 'G3', 'C4', '-', 'C4', 'G3', 'C4'
    ]
  },
  {
    id: 'mary',
    name: '玛丽有只小羊羔',
    desc: '简单明快的练习曲',
    notes: [
      'E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4', '-',
      'D4', 'D4', 'D4', '-', 'E4', 'G4', 'G4', '-',
      'E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4', 'E4',
      'D4', 'D4', 'E4', 'D4', 'C4'
    ]
  },
  {
    id: 'free',
    name: '自由音阶',
    desc: '随连击逐级升调，不按曲谱',
    notes: []
  }
];

let customSongs = [];

function registerCustomSongs(list) {
  customSongs = Array.isArray(list) ? list.slice() : [];
}

function getSongs() {
  return SONGS.concat(customSongs);
}

const SOLFEGE = {
  C: 'Do', 'C#': 'Di', D: 'Re', 'D#': 'Ri', E: 'Mi', F: 'Fa',
  'F#': 'Fi', G: 'Sol', 'G#': 'Sol♯', A: 'La', 'A#': 'Li', B: 'Si'
};

function getSong(id) {
  const songs = getSongs();
  for (let i = 0; i < songs.length; i++) {
    if (songs[i].id === id) return songs[i];
  }
  return SONGS[0];
}

function getPlayableNotes(id) {
  if (id === 'free') return FREE_SCALE.slice();
  return getSong(id).notes.filter(function (n) { return n !== '-'; });
}

/** 第 hitIndex 次命中时应弹出的音名（0 起，循环） */
function getNote(id, hitIndex) {
  const list = getPlayableNotes(id);
  if (!list.length) return 'C5';
  return list[((hitIndex % list.length) + list.length) % list.length];
}

/** 音名 -> 安全文件名，如 D#5 -> Ds5 */
function noteSafe(note) {
  return String(note).replace('#', 's');
}

/** 音名 -> 唱名，如 C4 -> Do */
function noteSolfege(note) {
  const m = /^([A-G]#?)(\d)$/.exec(note);
  return m ? SOLFEGE[m[1]] : '♪';
}

function noteLabel(note) {
  return noteSolfege(note) + ' · ' + note;
}

/** 音符序列 -> 旋律可视化柱条（按音高归一化到 20%~95%） */
function barsFromNotes(notes, maxCount) {
  const list = (notes || []).slice(0, maxCount || 20);
  if (!list.length) return [];
  const freqs = list.map(noteFrequency);
  const min = Math.min.apply(null, freqs);
  const max = Math.max.apply(null, freqs);
  return list.map(function (note, idx) {
    const pct = max > min ? 20 + (freqs[idx] - min) / (max - min) * 75 : 55;
    return { id: idx, height: Math.round(pct), label: noteSolfege(note) };
  });
}

function getMelodyBars(id, maxCount) {
  return barsFromNotes(getPlayableNotes(id), maxCount);
}

const PITCH_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NUMBER_TO_SEMI = { '1': 0, '2': 2, '3': 4, '4': 5, '5': 7, '6': 9, '7': 11 };

function midiToNote(midi) {
  const clamped = Math.max(36, Math.min(96, midi)); // C3 ~ C7
  return PITCH_NAMES[clamped % 12] + (Math.floor(clamped / 12) - 1);
}

function parseToken(token) {
  if (token === '0' || token === '-') return '-';
  // 音名写法：C4、D#5、F4
  let m = /^([A-G]#?)([2-6])$/.exec(token);
  if (m) return m[1] + m[2];
  // 简谱写法：1 2 3 5 6，' 或 ^ 升八度，_ 或前导 . 降八度
  m = /^(\.?)([1-7])(['^_]*)$/.exec(token);
  if (m) {
    let midi = 60 + NUMBER_TO_SEMI[m[2]];
    if (m[1] === '.') midi -= 12;
    const marks = m[3] || '';
    midi += (marks.match(/['^]/g) || []).length * 12;
    midi -= (marks.match(/_/g) || []).length * 12;
    return midiToNote(midi);
  }
  return null;
}

/** 解析用户指定的曲谱，支持简谱（1 2 3 5）与音名（C4 E4 G4） */
function parseNotation(text) {
  const tokens = String(text || '').trim().split(/[\s,，;；|]+/).filter(Boolean);
  const notes = [];
  let invalid = 0;
  tokens.forEach(function (tok) {
    const n = parseToken(tok);
    if (n) notes.push(n);
    else invalid++;
  });
  return { notes: notes, invalid: invalid, count: notes.length };
}

/** 全部需要生成的音频音名（含内置曲目与自定义曲目） */
function getAllNotes() {
  const set = {};
  getSongs().forEach(function (song) {
    (song.notes || []).forEach(function (n) { if (n !== '-') set[n] = true; });
  });
  FREE_SCALE.forEach(function (n) { set[n] = true; });
  return Object.keys(set);
}

/** 音名 -> 频率（十二平均律，A4 = 440Hz） */
function noteFrequency(note) {
  const m = /^([A-G]#?)(\d)$/.exec(note);
  if (!m) return 440;
  const semis = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const midi = (Number(m[2]) + 1) * 12 + semis[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

module.exports = {
  SONGS: SONGS,
  FREE_SCALE: FREE_SCALE,
  getSongs: getSongs,
  registerCustomSongs: registerCustomSongs,
  parseNotation: parseNotation,
  getSong: getSong,
  getPlayableNotes: getPlayableNotes,
  getNote: getNote,
  noteSafe: noteSafe,
  noteSolfege: noteSolfege,
  noteLabel: noteLabel,
  barsFromNotes: barsFromNotes,
  getMelodyBars: getMelodyBars,
  getAllNotes: getAllNotes,
  noteFrequency: noteFrequency
};
