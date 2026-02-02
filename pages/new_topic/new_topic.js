// new_topic.js
Page({
  data: {
    topicName: ''
  },

  // 输入框内容变化时更新数据
  inputChange(e) {
    this.setData({
      topicName: e.detail.value
    });
  },

  // 添加新主题
  addTopic(e) {
    const topicName = this.data.topicName.trim();

    if (!topicName) {
      wx.showToast({
        title: 'Please enter a topic name',
        icon: 'none'
      });
      return;
    }

    // 从本地存储获取现有主题列表
    const topics = wx.getStorageSync('topics') || [];

    // 创建新主题对象
    const newTopic = {
      id: Date.now().toString(), // 使用时间戳作为唯一ID
      name: topicName
    };

    // 添加新主题到列表
    topics.push(newTopic);

    // 保存到本地存储
    wx.setStorageSync('topics', topics);

    // 显示添加成功提示
    wx.showToast({
      title: 'Topic added',
      icon: 'success'
    });

    // 跳转到主题列表页面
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