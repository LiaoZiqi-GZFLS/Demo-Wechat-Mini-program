// topic.js
Page({
  data: {
    topicId: '',
    topicName: '',
    entries: []
  },

  onLoad(options) {
    // 获取从Topics页面传递的主题ID
    const topicId = options.id;
    this.setData({
      topicId: topicId
    });

    // 加载主题详情和条目列表
    this.loadTopicDetails();
  },

  onShow() {
    // 页面显示时重新加载主题详情和条目列表
    this.loadTopicDetails();
  },

  // 加载主题详情和条目列表
  loadTopicDetails() {
    const topicId = this.data.topicId;

    // 从本地存储获取主题列表
    const topics = wx.getStorageSync('topics') || [];
    // 查找当前主题
    const topic = topics.find(t => t.id === topicId);

    if (topic) {
      this.setData({
        topicName: topic.name
      });
    }

    // 从本地存储获取条目列表
    const allEntries = wx.getStorageSync('entries') || [];
    // 筛选当前主题的条目
    const entries = allEntries.filter(entry => entry.topicId === topicId);
    // 按添加时间排序，最新的在前
    entries.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

    this.setData({
      entries: entries
    });
  },

  // 导航到添加新条目页面
  navigateToNewEntry() {
    const topicId = this.data.topicId;
    wx.navigateTo({
      url: `/pages/new_entry/new_entry?topicId=${topicId}&topicName=${encodeURIComponent(this.data.topicName)}`
    });
  },

  // 导航到编辑条目页面
  navigateToEditEntry(e) {
    const entryId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/edit_entry/edit_entry?id=${entryId}`
    });
  },

  // 删除条目
  deleteEntry(e) {
    const entryId = e.currentTarget.dataset.id;

    // 显示确认对话框
    wx.showModal({
      title: 'Delete Entry',
      content: 'Are you sure you want to delete this entry?',
      success: (res) => {
        if (res.confirm) {
          // 从本地存储获取所有条目
          const allEntries = wx.getStorageSync('entries') || [];
          // 过滤掉要删除的条目
          const newEntries = allEntries.filter(entry => entry.id !== entryId);
          // 保存更新后的条目列表
          wx.setStorageSync('entries', newEntries);
          // 重新加载条目列表
          this.loadTopicDetails();
          // 显示删除成功提示
          wx.showToast({
            title: 'Entry deleted',
            icon: 'success'
          });
        }
      }
    });
  }
});