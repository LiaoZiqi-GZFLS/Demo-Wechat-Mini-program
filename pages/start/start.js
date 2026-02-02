// start.js
Page({
  data: {
    // 页面数据
  },

  // 跳转到内部游戏页面
  navigateToGame(e) {
    const url = e.currentTarget.dataset.url;
    wx.navigateTo({
      url: url
    });
  },

  // 跳转到外部链接
  navigateToExternal(e) {
    const url = e.currentTarget.dataset.url;
    wx.navigateTo({
      url: `/pages/webview/webview?url=${encodeURIComponent(url)}`
    });
  },

  onLoad() {
    // 页面加载时的初始化操作
  },

  onShow() {
    // 页面显示时的操作
  }
});