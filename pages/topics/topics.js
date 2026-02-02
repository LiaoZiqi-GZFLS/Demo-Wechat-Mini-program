// topics.js
Page({
  data: {
    topics: []
  },

  onLoad() {
    // 页面加载时获取主题列表
    this.loadTopics();
  },

  onShow() {
    // 页面显示时重新加载主题列表
    this.loadTopics();
  },

  // 加载主题列表
  loadTopics() {
    // 从本地存储获取主题列表
    const topics = wx.getStorageSync('topics') || [];
    this.setData({
      topics: topics
    });
  },

  // 导航到主题详情页
  navigateToTopic(e) {
    const topicId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/topic/topic?id=${topicId}`
    });
  },

  // 导航到添加新主题页面
  navigateToNewTopic() {
    wx.navigateTo({
      url: '/pages/new_topic/new_topic'
    });
  },

  // 删除主题
  deleteTopic(e) {
    const topicId = e.currentTarget.dataset.id;
    const topics = this.data.topics;
    const newTopics = topics.filter(topic => topic.id !== topicId);

    // 显示确认对话框
    wx.showModal({
      title: 'Delete Topic',
      content: 'Are you sure you want to delete this topic?',
      success: (res) => {
        if (res.confirm) {
          // 确认删除，更新本地存储
          wx.setStorageSync('topics', newTopics);
          // 更新页面数据
          this.setData({
            topics: newTopics
          });
          // 显示删除成功提示
          wx.showToast({
            title: 'Topic deleted',
            icon: 'success'
          });
        }
      }
    });
  }
});