// snake.js
Page({
  data: {
    score: 0,
    gridSize: 20,
    snake: [],
    food: {
      x: 0,
      y: 0
    },
    direction: 'right',
    nextDirection: 'right',
    gameArea: {
      width: 0,
      height: 0
    },
    gameRunning: false,
    gamePaused: false,
    gameSpeed: 150,
    lastTimestamp: 0,
    touchStart: {
      x: 0,
      y: 0
    }
  },

  onLoad() {
    // 初始化游戏区域大小
    this.initGameArea();
    // 初始化蛇
    this.initSnake();
    // 生成食物
    this.generateFood();
  },

  onShow() {
    // 页面显示时再次初始化游戏区域大小
    this.initGameArea();
  },

  onUnload() {
    // 页面卸载时的操作
  },

  initGameArea() {
    // 获取游戏区域大小
    const query = wx.createSelectorQuery();
    query.select('.game-area').boundingClientRect();
    query.exec((res) => {
      if (res[0]) {
        this.setData({
          'gameArea.width': res[0].width,
          'gameArea.height': res[0].height
        });
        // 初始化蛇
        this.initSnake();
        // 生成食物
        this.generateFood();
      }
    });
  },

  initSnake() {
    const { gameArea, gridSize } = this.data;
    if (gameArea.width > 0 && gameArea.height > 0) {
      const initialLength = 3;
      const snake = [];
      const centerX = Math.floor(gameArea.width / (2 * gridSize)) * gridSize;
      const centerY = Math.floor(gameArea.height / (2 * gridSize)) * gridSize;

      for (let i = 0; i < initialLength; i++) {
        snake.push({
          x: centerX - i * gridSize,
          y: centerY
        });
      }

      this.setData({
        snake,
        direction: 'right',
        nextDirection: 'right'
      });
    }
  },

  generateFood() {
    const { gameArea, gridSize, snake } = this.data;
    if (gameArea.width > 0 && gameArea.height > 0) {
      let foodX, foodY;
      let collision;

      do {
        collision = false;
        foodX = Math.floor(Math.random() * (gameArea.width / gridSize)) * gridSize;
        foodY = Math.floor(Math.random() * (gameArea.height / gridSize)) * gridSize;

        // 检查食物是否与蛇身碰撞
        for (let i = 0; i < snake.length; i++) {
          if (snake[i].x === foodX && snake[i].y === foodY) {
            collision = true;
            break;
          }
        }
      } while (collision);

      this.setData({
        food: {
          x: foodX,
          y: foodY
        }
      });
    }
  },

  startGame() {
    if (!this.data.gameRunning) {
      this.setData({ gameRunning: true, gamePaused: false });
      this.gameLoop();
    } else if (this.data.gamePaused) {
      this.setData({ gamePaused: false });
      this.gameLoop();
    }
  },

  pauseGame() {
    this.setData({ gamePaused: true });
  },

  resetGame() {
    this.setData({ score: 0, gameRunning: false, gamePaused: false });
    this.initSnake();
    this.generateFood();
  },

  gameLoop(timestamp = 0) {
    if (!this.data.gameRunning || this.data.gamePaused) return;

    this.setData({ lastTimestamp: timestamp });

    // 更新蛇的位置
    this.updateSnakePosition();

    // 检查碰撞
    if (this.checkCollisions()) {
      // 游戏结束
      this.gameOver();
      return;
    }

    // 检查是否吃到食物
    if (this.checkFoodCollision()) {
      // 增加得分
      this.setData({ score: this.data.score + 10 });
      // 增加蛇的长度
      this.growSnake();
      // 生成新的食物
      this.generateFood();
    }

    // 继续游戏循环
    setTimeout(() => this.gameLoop(Date.now()), this.data.gameSpeed);
  },

  updateSnakePosition() {
    const { snake, direction, gridSize, gameArea } = this.data;
    const newSnake = JSON.parse(JSON.stringify(snake));

    // 更新方向
    this.setData({ direction: this.data.nextDirection });

    // 移动蛇头
    const head = newSnake[0];
    switch (direction) {
      case 'up':
        head.y -= gridSize;
        break;
      case 'down':
        head.y += gridSize;
        break;
      case 'left':
        head.x -= gridSize;
        break;
      case 'right':
        head.x += gridSize;
        break;
    }

    // 移动蛇身
    for (let i = newSnake.length - 1; i > 0; i--) {
      newSnake[i].x = newSnake[i - 1].x;
      newSnake[i].y = newSnake[i - 1].y;
    }

    this.setData({ snake: newSnake });
  },

  checkCollisions() {
    const { snake, gameArea, gridSize } = this.data;
    const head = snake[0];

    // 检查边界碰撞
    if (
      head.x < 0 ||
      head.x >= gameArea.width ||
      head.y < 0 ||
      head.y >= gameArea.height
    ) {
      return true;
    }

    // 检查自身碰撞
    for (let i = 1; i < snake.length; i++) {
      if (snake[i].x === head.x && snake[i].y === head.y) {
        return true;
      }
    }

    return false;
  },

  checkFoodCollision() {
    const { snake, food } = this.data;
    const head = snake[0];

    return head.x === food.x && head.y === food.y;
  },

  growSnake() {
    const { snake } = this.data;
    const newSnake = JSON.parse(JSON.stringify(snake));
    const tail = newSnake[newSnake.length - 1];

    // 在蛇尾添加一个新的段
    newSnake.push({
      x: tail.x,
      y: tail.y
    });

    this.setData({ snake: newSnake });
  },

  gameOver() {
    this.setData({ gameRunning: false });
    wx.showModal({
      title: '游戏结束',
      content: `你的得分是: ${this.data.score}\n是否重新开始？`,
      success: (res) => {
        if (res.confirm) {
          this.resetGame();
        }
      }
    });
  },

  // 触摸事件处理
  handleTouchMove(e) {
    const { direction } = this.data;
    const touch = e.touches[0];
    const touchStart = this.data.touchStart;

    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;

    // 确定滑动方向
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // 水平滑动
      if (deltaX > 20 && direction !== 'left') {
        this.setData({ nextDirection: 'right' });
        // 重置触摸起点
        this.setData({
          'touchStart.x': touch.clientX,
          'touchStart.y': touch.clientY
        });
      } else if (deltaX < -20 && direction !== 'right') {
        this.setData({ nextDirection: 'left' });
        // 重置触摸起点
        this.setData({
          'touchStart.x': touch.clientX,
          'touchStart.y': touch.clientY
        });
      }
    } else {
      // 垂直滑动
      if (deltaY > 20 && direction !== 'up') {
        this.setData({ nextDirection: 'down' });
        // 重置触摸起点
        this.setData({
          'touchStart.x': touch.clientX,
          'touchStart.y': touch.clientY
        });
      } else if (deltaY < -20 && direction !== 'down') {
        this.setData({ nextDirection: 'up' });
        // 重置触摸起点
        this.setData({
          'touchStart.x': touch.clientX,
          'touchStart.y': touch.clientY
        });
      }
    }
  },

  // 触摸开始事件
  handleTouchStart(e) {
    const touch = e.touches[0];
    // 重置触摸起点
    this.setData({
      'touchStart.x': touch.clientX,
      'touchStart.y': touch.clientY
    });
  }
});