/**
 * 别踩白块 · 核心玩法引擎
 * 基于 Data-Camp/WeApp_Demos 的 Black-White-Blocks 重构：
 * - 不可变棋盘状态，稳定 serial 作为 wx:key，杜绝原地 reverse 污染 data
 * - O(1) 行列判定，不再解析 DOM id 字符串
 * - 自动节奏推进（限时阈值）+ 难度曲线 + 连击/Perfect 判定
 */
const COLS = 4;
const VISIBLE_ROWS = 4;

const MODES = {
  endless: {
    key: 'endless',
    name: '经典无尽',
    tag: '速度渐增',
    desc: '节奏越来越快，点错或漏点即结束',
    metric: 'score',
    badge: '∞'
  },
  time: {
    key: 'time',
    name: '30秒限时',
    tag: '争分夺秒',
    desc: '30 秒内尽可能多地点中黑块',
    metric: 'score',
    duration: 30,
    badge: '30s'
  },
  speed: {
    key: 'speed',
    name: '极速竞速',
    tag: '30块冲刺',
    desc: '完成 30 块，用时越短排名越高',
    metric: 'time',
    target: 30,
    badge: '30x'
  }
};

const MODE_ORDER = ['endless', 'time', 'speed'];

function createRow(serial) {
  return {
    serial: serial,
    blackCol: Math.floor(Math.random() * COLS),
    hit: false
  };
}

function createBoard(startSerial) {
  const first = startSerial || 0;
  const rows = [];
  for (let i = 0; i < VISIBLE_ROWS; i++) {
    rows.push(createRow(first + i));
  }
  return { rows: rows, nextSerial: first + VISIBLE_ROWS };
}

/** 返回当前行允许的点击时长（毫秒），随进度平滑加速 */
function stepInterval(mode, score) {
  if (mode === 'speed') return Math.max(250, 680 - score * 14);
  if (mode === 'time') return Math.max(320, 740 - score * 8);
  return Math.max(270, 880 - score * 11);
}

/** 判定点击：rows[0] 为最底行，即当前唯一可点击的目标行 */
function judgeTap(rows, col) {
  const target = rows[0];
  if (!target) return { ok: false, reason: 'empty' };
  if (col !== target.blackCol) {
    return { ok: false, reason: 'wrong', blackCol: target.blackCol };
  }
  return { ok: true, target: target };
}

/** 命中后推进棋盘：移除底行，顶部补一行 */
function advanceBoard(board) {
  const rows = board.rows.slice(1);
  rows.push(createRow(board.nextSerial));
  return { rows: rows, nextSerial: board.nextSerial + 1 };
}

/** 根据模式给出成绩评级 */
function grade(mode, score, timeMs, maxCombo) {
  if (mode === 'speed') {
    if (timeMs <= 9000) return 'S';
    if (timeMs <= 12000) return 'A';
    if (timeMs <= 16000) return 'B';
    return 'C';
  }
  const combined = score + maxCombo * 0.25;
  if (combined >= 90) return 'S';
  if (combined >= 55) return 'A';
  if (combined >= 28) return 'B';
  return 'C';
}

function formatTime(ms) {
  const total = Math.max(0, ms) / 1000;
  const m = Math.floor(total / 60);
  const s = Math.floor(total % 60);
  const cs = Math.floor((total * 100) % 100);
  const pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  return (m > 0 ? pad(m) + ':' : '') + pad(s) + '.' + pad(cs);
}

module.exports = {
  COLS: COLS,
  VISIBLE_ROWS: VISIBLE_ROWS,
  MODES: MODES,
  MODE_ORDER: MODE_ORDER,
  createRow: createRow,
  createBoard: createBoard,
  stepInterval: stepInterval,
  judgeTap: judgeTap,
  advanceBoard: advanceBoard,
  grade: grade,
  formatTime: formatTime
};
