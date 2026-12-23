const core = require('../../utils/game-core');

const REASON_TEXT = {
  wrong: '踩到白块，本局结束',
  row: '需要点击最底部的黑块',
  miss: '没能及时点中，节奏中断',
  timeup: '30 秒时间到！',
  complete: '30 块全部完成！'
};

Page({
  data: {
    theme: 'neon',
    result: null,
    modeName: '',
    mainValue: '',
    mainLabel: '',
    reasonText: '',
    bestText: ''
  },

  onShow() {
    const app = getApp();
    const settings = app.refreshSettings();
    app.applyNavBar(settings.theme);
    const result = app.globalData.lastResult;
    if (!result || !core.MODES[result.mode]) {
      wx.reLaunch({ url: '/pages/index/index' });
      return;
    }
    const mode = core.MODES[result.mode];
    this.setData({
      theme: settings.theme,
      result: result,
      modeName: mode.name,
      mainValue: mode.metric === 'time' ? core.formatTime(result.timeMs) : String(result.score),
      mainLabel: mode.metric === 'time' ? '完成用时' : '本局得分',
      reasonText: REASON_TEXT[result.reason] || '本局结束',
      bestText: result.mode === 'speed'
        ? '平均 ' + core.formatTime(result.timeMs / Math.max(1, result.score)) + ' / 块'
        : '本局用时 ' + core.formatTime(result.timeMs)
    });
  },

  playAgain() {
    wx.redirectTo({ url: '/pages/game/game?mode=' + this.data.result.mode });
  },

  goHome() {
    wx.reLaunch({ url: '/pages/index/index' });
  },

  goRank() {
    wx.navigateTo({ url: '/pages/rank/rank?mode=' + this.data.result.mode });
  }
});
