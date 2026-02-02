// edit_entry.js
Page({
  data: {
    entryId: '',
    entryText: ''
  },

  onLoad(options) {
    // 获取从Topic页面传递的条目ID
    const entryId = options.id;
    this.setData({
      entryId: entryId
    });

    // 加载现有条目数据
    this.loadEntryData();
  },

  // 加载现有条目数据
  loadEntryData() {
    const entryId = this.data.entryId;

    // 从本地存储获取条目列表
    const entries = wx.getStorageSync('entries') || [];
    // 查找当前条目
    const entry = entries.find(e => e.id === entryId);

    if (entry) {
      this.setData({
        entryText: entry.text
      });
    }
  },

  // 输入框内容变化时更新数据
  inputChange(e) {
    this.setData({
      entryText: e.detail.value
    });
  },

  // 保存条目修改
  editEntry(e) {
    const entryText = this.data.entryText.trim();

    if (!entryText) {
      wx.showToast({
        title: 'Please enter some text',
        icon: 'none'
      });
      return;
    }

    // 从本地存储获取条目列表
    const entries = wx.getStorageSync('entries') || [];
    // 查找当前条目
    const entryIndex = entries.findIndex(e => e.id === this.data.entryId);

    if (entryIndex !== -1) {
      // 更新条目内容
      entries[entryIndex].text = entryText;

      // 保存到本地存储
      wx.setStorageSync('entries', entries);

      // 显示保存成功提示
      wx.showToast({
        title: 'Changes saved',
        icon: 'success'
      });

      // 跳回主题详情页面
      setTimeout(() => {
        wx.navigateBack({
          delta: 1
        });
      }, 1000);
    }
  },

  // 取消操作，返回上一页
  navigateBack() {
    wx.navigateBack({
      delta: 1
    });
  }
});