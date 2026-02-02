// new_entry.js
Page({
  data: {
    topicId: '',
    topicName: '',
    entryText: ''
  },

  onLoad(options) {
    // 获取从Topic页面传递的主题ID和主题名称
    const topicId = options.topicId;
    const topicName = decodeURIComponent(options.topicName);

    this.setData({
      topicId: topicId,
      topicName: topicName
    });
  },

  // 输入框内容变化时更新数据
  inputChange(e) {
    this.setData({
      entryText: e.detail.value
    });
  },

  // 添加新条目
  addEntry(e) {
    const entryText = this.data.entryText.trim();

    if (!entryText) {
      wx.showToast({
        title: 'Please enter some text',
        icon: 'none'
      });
      return;
    }

    // 从本地存储获取现有条目列表
    const entries = wx.getStorageSync('entries') || [];

    // 创建新条目对象
    const newEntry = {
      id: Date.now().toString(), // 使用时间戳作为唯一ID
      topicId: this.data.topicId,
      text: entryText,
      dateAdded: new Date().toLocaleString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    };

    // 添加新条目到列表
    entries.push(newEntry);

    // 保存到本地存储
    wx.setStorageSync('entries', entries);

    // 显示添加成功提示
    wx.showToast({
      title: 'Entry added',
      icon: 'success'
    });

    // 跳回主题详情页面
    setTimeout(() => {
      wx.navigateBack({
        delta: 1
      });
    }, 1000);
  },

  // 取消操作，返回上一页
  navigateBack() {
    wx.navigateBack({
      delta: 1
    });
  }
});