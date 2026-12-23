const storage = require('../../utils/storage');
const music = require('../../utils/music');
const audio = require('../../utils/audio');

const EXAMPLE = '1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - | 5 6 5 4 3 1 | 5 6 5 4 3 1 | 1 .5 1 - | 1 .5 1 -';

Page({
  data: {
    theme: 'neon',
    title: '',
    notation: '',
    parsedCount: 0,
    invalidCount: 0,
    bars: [],
    previewing: false,
    savedList: []
  },

  onShow() {
    const app = getApp();
    const settings = app.refreshSettings();
    app.applyNavBar(settings.theme);
    this.setData({ theme: settings.theme, savedList: storage.getCustomSongs() });
    wx.setNavigationBarTitle({ title: '指定音乐' });
  },

  onHide() {
    audio.stopPreview();
  },

  onUnload() {
    audio.stopPreview();
    if (this.previewTimer) clearTimeout(this.previewTimer);
  },

  onTitleInput(event) {
    this.setData({ title: event.detail.value });
  },

  onNotationInput(event) {
    const notation = event.detail.value;
    const parsed = music.parseNotation(notation);
    this.setData({
      notation: notation,
      parsedCount: parsed.count,
      invalidCount: parsed.invalid,
      bars: music.barsFromNotes(parsed.notes, 20)
    });
  },

  fillExample() {
    this.setData({ title: '两只老虎' });
    this.onNotationInput({ detail: { value: EXAMPLE } });
  },

  preview() {
    const parsed = music.parseNotation(this.data.notation);
    if (parsed.count < 2) {
      wx.showToast({ title: '请先输入至少 2 个音符', icon: 'none' });
      return;
    }
    if (audio.detectEngine() === 'none') {
      wx.showToast({ title: audio.describeEngine('none'), icon: 'none' });
      return;
    }
    audio.playNoteList(parsed.notes, 16, true);
    this.setData({ previewing: true });
    if (this.previewTimer) clearTimeout(this.previewTimer);
    const self = this;
    this.previewTimer = setTimeout(function () {
      self.setData({ previewing: false });
      self.previewTimer = null;
    }, 3800);
  },

  saveAndUse() {
    const parsed = music.parseNotation(this.data.notation);
    const title = (this.data.title || '').trim();
    if (!title) {
      wx.showToast({ title: '请填写曲名', icon: 'none' });
      return;
    }
    if (parsed.count < 2 || parsed.count > 120) {
      wx.showToast({ title: '曲谱需要 2~120 个音符', icon: 'none' });
      return;
    }
    const song = {
      id: 'custom_' + Date.now(),
      name: title,
      desc: '自定义曲谱 · ' + parsed.count + ' 音',
      notes: parsed.notes,
      custom: true
    };
    storage.saveCustomSong(song);
    music.registerCustomSongs(storage.getCustomSongs());
    const saved = storage.saveSettings(Object.assign({}, storage.getSettings(), { song: song.id }));
    const app = getApp();
    app.globalData.settings = saved;
    app.refreshSettings();
    wx.showToast({ title: '已设为当前曲目', icon: 'success' });
    const self = this;
    setTimeout(function () {
      wx.navigateBack({ fail: function () { wx.reLaunch({ url: '/pages/index/index' }); } });
    }, 700);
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
    }
    this.setData({ savedList: storage.getCustomSongs() });
  }
});
