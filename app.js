try {
  require('@tencent-ai/workbuddy-analytics').init({ applicationId: '__WORKBUDDY_APPLICATION_ID__' });
} catch (_) {}

const storage = require('./utils/storage');
const audio = require('./utils/audio');
const music = require('./utils/music');

App({
  globalData: {
    settings: storage.getSettings()
  },

  onLaunch() {
    music.registerCustomSongs(storage.getCustomSongs());
    audio.setEnabled(this.globalData.settings.sound);
  },

  refreshSettings() {
    this.globalData.settings = storage.getSettings();
    audio.setEnabled(this.globalData.settings.sound);
    return this.globalData.settings;
  },

  applyNavBar(theme) {
    const dark = theme !== 'mint';
    wx.setNavigationBarColor({
      frontColor: dark ? '#ffffff' : '#000000',
      backgroundColor: dark ? '#0b0e1a' : '#ecfdf5',
      fail: function () {}
    });
  }
});
