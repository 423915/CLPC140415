const core = require('../../utils/game-core');
const storage = require('../../utils/storage');

Page({
  data: {
    theme: 'neon',
    tabs: [],
    activeMode: 'endless',
    list: [],
    metricLabel: '得分'
  },

  onLoad(options) {
    const activeMode = options && core.MODES[options.mode] ? options.mode : 'endless';
    this.setData({ activeMode: activeMode });
  },

  onShow() {
    const app = getApp();
    const settings = app.refreshSettings();
    app.applyNavBar(settings.theme);
    this.setData({ theme: settings.theme });
    this.refresh();
  },

  refresh() {
    const ranks = storage.getRanks();
    const tabs = core.MODE_ORDER.map(function (key) {
      return { key: key, name: core.MODES[key].name, count: (ranks[key] || []).length };
    });
    const list = (ranks[this.data.activeMode] || []).map(function (item, idx) {
      const date = new Date(item.date);
      const pad = function (n) { return n < 10 ? '0' + n : '' + n; };
      return {
        index: idx + 1,
        score: item.score,
        timeText: core.formatTime(item.timeMs),
        maxCombo: item.maxCombo,
        grade: item.grade,
        dateText: (date.getMonth() + 1) + '/' + date.getDate() + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes()),
        valueText: core.MODES[this.data.activeMode].metric === 'time'
          ? core.formatTime(item.timeMs)
          : item.score + ' 块'
      };
    }.bind(this));
    this.setData({
      tabs: tabs,
      list: list,
      metricLabel: core.MODES[this.data.activeMode].metric === 'time' ? '用时' : '得分'
    });
  },

  switchMode(event) {
    this.setData({ activeMode: event.currentTarget.dataset.mode }, () => this.refresh());
  },

  clearAll() {
    const self = this;
    wx.showModal({
      title: '清空排行榜',
      content: '将删除三种模式的全部本地成绩，且无法恢复。',
      confirmText: '清空',
      confirmColor: '#fb7185',
      cancelText: '取消',
      success(res) {
        if (res.confirm) {
          storage.clearRanks();
          self.refresh();
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  }
});
