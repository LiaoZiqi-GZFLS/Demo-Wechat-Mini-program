// webview.js
Page({
  data: {
    url: ''
  },

  onLoad(options) {
    if (options.url) {
      this.setData({
        url: decodeURIComponent(options.url)
      });
    }
  },

  bindmessage(e) {
    console.log('webview message:', e.detail);
  },

  bindload(e) {
    console.log('webview loaded:', e.detail);
  },

  binderror(e) {
    console.error('webview error:', e.detail);
  }
});