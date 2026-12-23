const core = require('../../utils/game-core');
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const music = require('../../utils/music');

Page({
  data: {
    theme: 'neon',
    modeKey: 'endless',
    modeName: '经典无尽',
    songId: 'twinkle',
    songName: '小星星',
    melodyBars: music.getMelodyBars('twinkle'),
    songs: music.getSongs(),
    noteFx: true,
    notes: [],
    sheetOpen: false,
    previewing: '',
    phase: 'countdown',
    countdown: 3,
    rows: [],
    cells: [0, 1, 2, 3],
    rowHeight: 180,
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfect: 0,
    primaryText: '0',
    primaryLabel: '分数',
    secondaryText: '',
    timerPercent: 100,
    progressPercent: 0,
    feedback: '',
    feedbackKey: 0,
    feedbackToggle: false,
    wrongCol: -1,
    pausedByHide: false
  },

  onLoad(options) {
    const modeKey = core.MODES[options.mode] ? options.mode : 'endless';
    const settings = getApp().refreshSettings();
    getApp().applyNavBar(settings.theme);
    audio.setEnabled(settings.sound);

    let windowHeight = 667;
    try {
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      windowHeight = info.windowHeight || 667;
    } catch (e) {
      // 使用默认高度
    }
    const rowHeight = Math.floor(windowHeight / core.VISIBLE_ROWS);
    const board = core.createBoard(0);
    const mode = core.MODES[modeKey];

    const song = music.getSong(settings.song);
    this.board = board;
    this.modeKey = modeKey;
    this.settings = settings;
    this.songId = song.id;
    this.noteSeq = 0;
    this.resumeAfterSheet = false;
    this.previewTimer = null;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfect = 0;
    this.startAt = 0;
    this.pausedAt = 0;
    this.pausedTotal = 0;
    this.lastHitAt = 0;
    this.lastTapAt = 0;
    this.tickTimer = null;
    this.countdownTimers = [];
    this.endTimer = null;
    this.finished = false;
    this.didFinish = false;

    this.setData({
      theme: settings.theme,
      modeKey: modeKey,
      modeName: mode.name,
      songId: song.id,
      songName: song.name,
      melodyBars: music.getMelodyBars(song.id),
      noteFx: !!settings.noteFx,
      rows: board.rows,
      rowHeight: rowHeight,
      primaryLabel: mode.metric === 'time' ? '用时' : '分数',
      primaryText: mode.metric === 'time' ? '0.00' : '0',
      secondaryText: mode.duration ? mode.duration + 's' : (mode.target ? '0/' + mode.target : '连击 0')
    });

    wx.setNavigationBarTitle({ title: mode.name });
    audio.preload(music.getPlayableNotes(song.id).slice(0, 4));
    this.startCountdown();
  },

  onHide() {
    if (this.data.phase === 'playing') {
      this.pause(true);
    }
  },

  onUnload() {
    this.clearTimers();
    audio.stopAll();
  },

  clearTimers() {
    if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; }
    if (this.endTimer) { clearTimeout(this.endTimer); this.endTimer = null; }
    if (this.previewTimer) { clearTimeout(this.previewTimer); this.previewTimer = null; }
    this.countdownTimers.forEach(function (id) { clearTimeout(id); });
    this.countdownTimers = [];
    audio.stopPreview();
  },

  startCountdown() {
    const self = this;
    this.setData({ countdown: 3 });
    const steps = [
      { delay: 600, num: 2 },
      { delay: 1200, num: 1 }
    ];
    steps.forEach(function (step) {
      const id = setTimeout(function () {
        self.setData({ countdown: step.num });
        if (step.num === 1) audio.playStart();
      }, step.delay);
      self.countdownTimers.push(id);
    });
    const go = setTimeout(function () {
      self.setData({ countdown: 0, phase: 'playing' });
      self.beginPlay();
    }, 1800);
    this.countdownTimers.push(go);
  },

  beginPlay() {
    const now = Date.now();
    this.startAt = now;
    this.lastHitAt = now;
    this.lastTapAt = 0;
    this.pausedTotal = 0;
    this.finished = false;
    this.didFinish = false;
    const self = this;
    if (this.tickTimer) clearInterval(this.tickTimer);
    this.tickTimer = setInterval(function () { self.onTick(); }, 50);
  },

  onTick() {
    if (this.data.phase !== 'playing' || this.finished) return;
    const now = Date.now();
    const mode = core.MODES[this.modeKey];
    const activeElapsed = now - this.startAt - this.pausedTotal;
    const interval = core.stepInterval(this.modeKey, this.score);
    const deadline = this.lastHitAt + interval;

    // 限时模式到达时限
    if (mode.duration && activeElapsed >= mode.duration * 1000) {
      this.finish('timeup');
      return;
    }

    // 当前行超时未点击，判定漏点
    if (now >= deadline) {
      this.finish('miss');
      return;
    }

    const timerPercent = Math.max(0, Math.min(100, (deadline - now) / interval * 100));
    const patch = { timerPercent: timerPercent };

    if (mode.metric === 'time') {
      patch.primaryText = core.formatTime(activeElapsed);
      patch.progressPercent = Math.min(100, this.score / mode.target * 100);
      patch.secondaryText = this.score + '/' + mode.target;
    } else if (mode.duration) {
      patch.primaryText = String(this.score);
      patch.secondaryText = Math.max(0, Math.ceil((mode.duration * 1000 - activeElapsed) / 1000)) + 's';
      patch.progressPercent = Math.min(100, activeElapsed / (mode.duration * 1000) * 100);
    } else {
      patch.secondaryText = '连击 ' + this.combo;
      patch.progressPercent = Math.min(100, (1 - timerPercent / 100) * 100);
    }
    this.setData(patch);
  },

  handleTap(event) {
    if (this.data.phase !== 'playing' || this.finished) return;
    const now = Date.now();
    if (now - this.lastTapAt < 45) return;
    this.lastTapAt = now;

    const rowIndex = Number(event.currentTarget.dataset.row);
    const col = Number(event.currentTarget.dataset.col);
    const mode = core.MODES[this.modeKey];
    const interval = core.stepInterval(this.modeKey, this.score);

    if (rowIndex !== 0) {
      this.handleWrong('row', col, now);
      return;
    }

    const verdict = core.judgeTap(this.board.rows, col);
    if (!verdict.ok) {
      this.handleWrong(verdict.reason, col, now);
      return;
    }

    // 命中：不可变推进棋盘
    this.board = core.advanceBoard(this.board);
    this.score += 1;
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    const gap = now - this.lastHitAt;
    const isPerfect = this.combo > 1 && gap < interval * 0.48;
    if (isPerfect) this.perfect += 1;
    this.lastHitAt = now;

    const note = audio.playHit(this.combo, this.songId, this.score - 1);
    audio.vibrate(this.settings.vibrate, 'light');

    const patch = {
      rows: this.board.rows,
      score: this.score,
      combo: this.combo,
      maxCombo: this.maxCombo,
      perfect: this.perfect,
      timerPercent: 100,
      feedback: isPerfect ? 'PERFECT' : 'GOOD',
      feedbackKey: this.data.feedbackKey + 1,
      feedbackToggle: (this.data.feedbackKey + 1) % 2 === 0,
      wrongCol: -1
    };

    // 命中处「弹出」音符：从黑块位置升起并淡出
    if (this.data.noteFx && note) {
      const id = ++this.noteSeq;
      const item = {
        id: id,
        glyph: id % 2 ? '♪' : '♫',
        label: music.noteSolfege(note),
        x: (col + 0.5) * 25,
        bottom: Math.round(this.data.rowHeight * 0.45)
      };
      patch.notes = this.data.notes.concat([item]).slice(-6);
      const self = this;
      setTimeout(function () {
        self.setData({
          notes: self.data.notes.filter(function (n) { return n.id !== id; })
        });
      }, 780);
    }
    if (mode.metric === 'time') {
      patch.primaryText = core.formatTime(now - this.startAt - this.pausedTotal);
      patch.secondaryText = this.score + '/' + mode.target;
      patch.progressPercent = Math.min(100, this.score / mode.target * 100);
    } else {
      patch.primaryText = String(this.score);
      patch.secondaryText = mode.duration
        ? Math.max(0, Math.ceil((mode.duration * 1000 - (now - this.startAt - this.pausedTotal)) / 1000)) + 's'
        : '连击 ' + this.combo;
    }
    this.setData(patch);

    if (mode.target && this.score >= mode.target) {
      this.finish('complete');
    }
  },

  handleWrong(reason, col, now) {
    this.finished = true;
    this.setData({
      phase: 'ending',
      wrongCol: col,
      feedback: reason === 'row' ? '点最底行' : '踩到白块',
      feedbackKey: this.data.feedbackKey + 1,
      feedbackToggle: (this.data.feedbackKey + 1) % 2 === 0
    });
    if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; }
    audio.playMiss();
    audio.vibrate(this.settings.vibrate, 'heavy');
    const self = this;
    this.endTimer = setTimeout(function () { self.finish(reason); }, 360);
  },

  pause(byHide) {
    if (this.data.phase !== 'playing') return;
    this.pausedAt = Date.now();
    if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; }
    this.setData({ phase: 'paused', pausedByHide: !!byHide });
  },

  resume() {
    if (this.data.phase !== 'paused') return;
    const now = Date.now();
    this.pausedTotal += now - this.pausedAt;
    this.lastHitAt = now;
    this.lastTapAt = now;
    this.setData({ phase: 'playing', pausedByHide: false });
    const self = this;
    if (this.tickTimer) clearInterval(this.tickTimer);
    this.tickTimer = setInterval(function () { self.onTick(); }, 50);
  },

  restart() {
    this.clearTimers();
    const board = core.createBoard(0);
    this.board = board;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfect = 0;
    this.finished = false;
    this.didFinish = false;
    this.pausedTotal = 0;
    this.setData({
      phase: 'countdown',
      countdown: 3,
      rows: board.rows,
      score: 0,
      combo: 0,
      maxCombo: 0,
      perfect: 0,
      timerPercent: 100,
      progressPercent: 0,
      feedback: '',
      wrongCol: -1,
      notes: [],
      primaryText: this.modeKey === 'speed' ? '0.00' : '0',
      secondaryText: core.MODES[this.modeKey].duration
        ? core.MODES[this.modeKey].duration + 's'
        : (core.MODES[this.modeKey].target ? '0/' + core.MODES[this.modeKey].target : '连击 0')
    });
    this.startCountdown();
  },

  noop() {},

  testSound() {
    wx.showToast({ title: audio.describeEngine(audio.testSound()), icon: 'none' });
  },

  openSheet() {
    audio.stopPreview();
    if (this.previewTimer) { clearTimeout(this.previewTimer); this.previewTimer = null; }
    this.resumeAfterSheet = this.data.phase === 'playing';
    if (this.resumeAfterSheet) this.pause(false);
    this.setData({
      sheetOpen: true,
      previewing: '',
      songs: music.getSongs(),
      melodyBars: music.getMelodyBars(this.songId)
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
      this.songId = 'twinkle';
      this.setData({
        songId: 'twinkle',
        songName: '小星星',
        melodyBars: music.getMelodyBars('twinkle')
      });
    }
    this.setData({ songs: music.getSongs() });
  },

  closeSheet() {
    audio.stopPreview();
    if (this.previewTimer) { clearTimeout(this.previewTimer); this.previewTimer = null; }
    this.setData({ sheetOpen: false, previewing: '' });
    if (this.resumeAfterSheet) {
      this.resumeAfterSheet = false;
      this.resume();
    }
  },

  chooseSong(event) {
    const id = event.currentTarget.dataset.song;
    const song = music.getSong(id);
    const saved = storage.saveSettings(Object.assign({}, this.settings, { song: song.id }));
    const app = getApp();
    app.globalData.settings = saved;
    app.refreshSettings();
    this.settings = saved;
    this.songId = song.id;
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
  },

  confirmExit() {
    const self = this;
    wx.showModal({
      title: '退出本局？',
      content: '当前成绩将不会保存。',
      confirmText: '退出',
      cancelText: '继续玩',
      success(res) {
        if (res.confirm) {
          self.clearTimers();
          wx.navigateBack({ fail: function () { wx.reLaunch({ url: '/pages/index/index' }); } });
        }
      }
    });
  },

  finish(reason) {
    if (this.didFinish) return;
    this.didFinish = true;
    this.finished = true;
    this.clearTimers();
    const timeMs = Math.max(0, Date.now() - this.startAt - this.pausedTotal);
    const grade = core.grade(this.modeKey, this.score, timeMs, this.maxCombo);
    const payload = {
      mode: this.modeKey,
      score: this.score,
      timeMs: timeMs,
      maxCombo: this.maxCombo,
      perfect: this.perfect,
      grade: grade,
      reason: reason
    };
    const submitted = storage.submitScore(payload);
    payload.isBest = submitted.isBest;
    payload.rank = submitted.rank;
    getApp().globalData.lastResult = payload;
    this.setData({ phase: 'over' });
    wx.redirectTo({ url: '/pages/result/result' });
  }
});
