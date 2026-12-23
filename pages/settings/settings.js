const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const music = require('../../utils/music');

const THEMES = [
  { key: 'neon', name: '暗夜霓虹', desc: '青紫渐变 · 沉浸节奏', swatch: 'linear-gradient(135deg, #5eead4, #a78bfa)' },
  { key: 'classic', name: '经典黑白', desc: '纯黑琴键 · 街机原味', swatch: 'linear-gradient(135deg, #111111, #facc15)' },
  { key: 'mint', name: '薄荷日间', desc: '清爽浅色 · 轻松解压', swatch: 'linear-gradient(135deg, #ecfdf5, #059669)' }
];

Page({
  data: {
    theme: 'neon',
    settings: storage.getSettings(),
    themes: THEMES,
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
      settings: settings,
      songId: song.id,
      songName: song.name,
      songs: music.getSongs(),
      melodyBars: music.getMelodyBars(song.id)
    });
  },

  onHide() {
    audio.stopPreview();
  },

  onSoundChange(event) {
    const settings = Object.assign({}, this.data.settings, { sound: event.detail.value });
    this.apply(settings);
    if (settings.sound) audio.playStart();
  },

  onVibrateChange(event) {
    const settings = Object.assign({}, this.data.settings, { vibrate: event.detail.value });
    this.apply(settings);
    if (settings.vibrate) audio.vibrate(true, 'light');
  },

  onNoteFxChange(event) {
    const settings = Object.assign({}, this.data.settings, { noteFx: event.detail.value });
    this.apply(settings);
  },

  chooseTheme(event) {
    const settings = Object.assign({}, this.data.settings, { theme: event.currentTarget.dataset.theme });
    this.apply(settings);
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
    const saved = storage.saveSettings(Object.assign({}, this.data.settings, { song: song.id }));
    audio.stopPreview();
    audio.playNote(music.getNote(song.id, 0));
    this.apply(saved);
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
  },

  apply(settings) {
    const saved = storage.saveSettings(settings);
    const app = getApp();
    app.globalData.settings = saved;
    app.refreshSettings();
    app.applyNavBar(saved.theme);
    this.setData({ settings: saved, theme: saved.theme });
  }
});
