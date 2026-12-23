const core = require('../../utils/game-core');
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const music = require('../../utils/music');

Page({
  data: {
    theme: 'neon',
    modes: [],
    stats: { games: 0, tiles: 0, maxCombo: 0 },
    songs: music.getSongs(),
    songId: 'twinkle',
    songName: '小星星',
    melodyBars: music.getMelodyBars('twinkle'),
    sheetOpen: false,
    previewing: ''
  },

  onShow() {
    const app = getApp();
    const settings = app.refreshSettings();
    app.applyNavBar(settings.theme);
    const song = music.getSong(settings.song);
    this.setData({
      theme: settings.theme,
      songId: song.id,
      songName: song.name,
      songs: music.getSongs(),
      melodyBars: music.getMelodyBars(song.id)
    });
    if (!this.preloaded) {
      this.preloaded = true;
      audio.preload(music.getPlayableNotes(song.id).slice(0, 4));
    }
    this.refresh();
  },

  onHide() {
    audio.stopPreview();
  },

  refresh() {
    const ranks = storage.getRanks();
    const modes = core.MODE_ORDER.map(function (key) {
      const m = core.MODES[key];
      const best = storage.getBest(key, ranks);
      let bestText = '暂无记录';
      if (best) {
        bestText = key === 'speed'
          ? '最快 ' + core.formatTime(best.timeMs)
          : '最高 ' + best.score + ' 块';
      }
      return {
        key: m.key,
        name: m.name,
        tag: m.tag,
        desc: m.desc,
        badge: m.badge,
        bestText: bestText,
        hasRecord: !!best
      };
    });
    this.setData({
      modes: modes,
      stats: storage.getStats()
    });
  },

  startGame(event) {
    const mode = event.currentTarget.dataset.mode;
    wx.navigateTo({ url: '/pages/game/game?mode=' + mode });
  },

  goRank() {
    wx.navigateTo({ url: '/pages/rank/rank' });
  },

  goSettings() {
    wx.navigateTo({ url: '/pages/settings/settings' });
  },

  noop() {},

  testSound() {
    wx.showToast({ title: audio.describeEngine(audio.testSound()), icon: 'none' });
  },

  openSheet() {
    this.setData({
      sheetOpen: true,
      previewing: '',
      songs: music.getSongs(),
      melodyBars: music.getMelodyBars(this.data.songId)
    });
  },

  goCustomSong() {
    this.closeSheet();
    wx.navigateTo({ url: '/pages/custom-song/custom-song' });
  },

  deleteSong(event) {
    const id = event.currentTarget.dataset.id;
    storage.deleteCustomSong(id);
    music.registerCustomSongs(storage.getCustomSongs());
    const settings = storage.getSettings();
    if (settings.song === id) {
      const saved = storage.saveSettings(Object.assign({}, settings, { song: 'twinkle' }));
      const app = getApp();
      app.globalData.settings = saved;
      app.refreshSettings();
      const song = music.getSong('twinkle');
      this.setData({
        songId: song.id,
        songName: song.name,
        melodyBars: music.getMelodyBars(song.id)
      });
    }
    this.setData({ songs: music.getSongs() });
  },

  closeSheet() {
    audio.stopPreview();
    if (this.previewTimer) { clearTimeout(this.previewTimer); this.previewTimer = null; }
    this.setData({ sheetOpen: false, previewing: '' });
  },

  chooseSong(event) {
    const id = event.currentTarget.dataset.song;
    const song = music.getSong(id);
    const saved = storage.saveSettings(Object.assign({}, storage.getSettings(), { song: song.id }));
    const app = getApp();
    app.globalData.settings = saved;
    app.refreshSettings();
    audio.stopPreview();
    audio.playNote(music.getNote(song.id, 0));
    this.setData({ songId: song.id, songName: song.name, melodyBars: music.getMelodyBars(song.id) });
    this.closeSheet();
  },

  previewSong(event) {
    const id = event.currentTarget.dataset.song;
    if (audio.detectEngine() === 'none') {
      wx.showToast({ title: audio.describeEngine('none'), icon: 'none' });
      return;
    }
    audio.playPreview(id);
    this.setData({ previewing: id });
    if (this.previewTimer) clearTimeout(this.previewTimer);
    const self = this;
    this.previewTimer = setTimeout(function () {
      self.setData({ previewing: '' });
      self.previewTimer = null;
    }, 3600);
  }
});
