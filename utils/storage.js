/**
 * 本地持久化层：设置、成绩榜、累计统计
 * 所有读写均做异常兜底，避免存储异常导致游戏崩溃
 */
const KEY_SETTINGS = 'pt_settings_v2';
const KEY_RANKS = 'pt_ranks_v2';
const KEY_STATS = 'pt_stats_v2';
const KEY_CUSTOM_SONGS = 'pt_custom_songs_v1';
const MAX_RANK_PER_MODE = 10;
const MAX_CUSTOM_SONGS = 20;

const DEFAULT_SETTINGS = {
  sound: true,
  vibrate: true,
  theme: 'neon',
  song: 'twinkle',
  noteFx: true
};

function safeGet(key, fallback) {
  try {
    const val = wx.getStorageSync(key);
    return val === '' || val === undefined || val === null ? fallback : val;
  } catch (e) {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    wx.setStorageSync(key, value);
    return true;
  } catch (e) {
    return false;
  }
}

function getSettings() {
  const saved = safeGet(KEY_SETTINGS, {});
  return Object.assign({}, DEFAULT_SETTINGS, saved || {});
}

function saveSettings(settings) {
  const merged = Object.assign({}, DEFAULT_SETTINGS, settings || {});
  safeSet(KEY_SETTINGS, merged);
  return merged;
}

function getRanks() {
  const saved = safeGet(KEY_RANKS, {});
  return Object.assign({ endless: [], time: [], speed: [] }, saved || {});
}

function getBest(mode, ranks) {
  const list = (ranks || getRanks())[mode] || [];
  if (!list.length) return null;
  return list[0];
}

/**
 * 提交成绩，返回 { rank, isBest, best, list }
 * endless / time 按 score 降序；speed 按 timeMs 升序
 */
function submitScore(result) {
  const ranks = getRanks();
  const list = (ranks[result.mode] || []).slice();
  const oldBest = list.length ? list[0] : null;
  const item = {
    score: result.score,
    timeMs: result.timeMs,
    maxCombo: result.maxCombo,
    perfect: result.perfect || 0,
    grade: result.grade,
    date: Date.now()
  };
  list.push(item);
  list.sort(function (a, b) {
    if (result.mode === 'speed') return a.timeMs - b.timeMs || b.maxCombo - a.maxCombo;
    return b.score - a.score || b.maxCombo - a.maxCombo;
  });
  const trimmed = list.slice(0, MAX_RANK_PER_MODE);
  const rank = trimmed.indexOf(item) + 1;
  const isBest = !oldBest || (result.mode === 'speed'
    ? item.timeMs < oldBest.timeMs
    : item.score > oldBest.score);
  ranks[result.mode] = trimmed;
  safeSet(KEY_RANKS, ranks);

  const stats = getStats();
  stats.games += 1;
  stats.tiles += result.score;
  stats.maxCombo = Math.max(stats.maxCombo || 0, result.maxCombo || 0);
  saveStats(stats);

  return {
    rank: rank,
    isBest: isBest,
    best: trimmed[0],
    list: trimmed
  };
}

function getStats() {
  return Object.assign({ games: 0, tiles: 0, maxCombo: 0 }, safeGet(KEY_STATS, {}) || {});
}

function saveStats(stats) {
  safeSet(KEY_STATS, stats);
  return stats;
}

function getCustomSongs() {
  const list = safeGet(KEY_CUSTOM_SONGS, []);
  return Array.isArray(list) ? list : [];
}

function saveCustomSong(song) {
  const list = getCustomSongs().filter(function (item) { return item.id !== song.id; });
  list.unshift(song);
  const trimmed = list.slice(0, MAX_CUSTOM_SONGS);
  safeSet(KEY_CUSTOM_SONGS, trimmed);
  return trimmed;
}

function deleteCustomSong(id) {
  const list = getCustomSongs().filter(function (item) { return item.id !== id; });
  safeSet(KEY_CUSTOM_SONGS, list);
  return list;
}

function clearRanks() {
  safeSet(KEY_RANKS, { endless: [], time: [], speed: [] });
}

module.exports = {
  getSettings: getSettings,
  saveSettings: saveSettings,
  getRanks: getRanks,
  getBest: getBest,
  submitScore: submitScore,
  getStats: getStats,
  getCustomSongs: getCustomSongs,
  saveCustomSong: saveCustomSong,
  deleteCustomSong: deleteCustomSong,
  clearRanks: clearRanks
};
