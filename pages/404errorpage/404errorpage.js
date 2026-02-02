// 404errorpage.js
Page({
  data: {
    score: 0,
    ball: {
      x: 0,
      y: 0,
      size: 15,
      dx: 2,
      dy: -2
    },
    paddle: {
      x: 0,
      y: 20,
      width: 80,
      height: 10
    },
    bricks: [],
    gameArea: {
      width: 0,
      height: 0
    },
    gameRunning: false,
    gamePaused: false,
    animationFrame: null
  },

  onLoad() {
    // 初始化游戏区域大小
    this.initGameArea();
    // 初始化砖块
    this.initBricks();
    // 初始化球的位置
    this.resetBallPosition();
  },

  onShow() {
    // 页面显示时再次初始化游戏区域大小
    this.initGameArea();
  },

  onUnload() {
    // 页面卸载时清除动画帧
    if (this.data.animationFrame) {
      clearTimeout(this.data.animationFrame);
    }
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
        // 初始化 paddle 位置
        this.setData({
          'paddle.x': (res[0].width - this.data.paddle.width) / 2
        });
        // 重置球的位置
        this.resetBallPosition();
      }
    });
  },

  initBricks() {
    const bricks = [];
    const brickRowCount = 3;
    const brickColumnCount = 5;
    const brickWidth = 60;
    const brickHeight = 20;
    const brickPadding = 10;
    const brickOffsetTop = 30;
    const brickOffsetLeft = 20;
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7'];

    for (let c = 0; c < brickColumnCount; c++) {
      for (let r = 0; r < brickRowCount; r++) {
        bricks.push({
          x: c * (brickWidth + brickPadding) + brickOffsetLeft,
          y: r * (brickHeight + brickPadding) + brickOffsetTop,
          width: brickWidth,
          height: brickHeight,
          color: colors[Math.floor(Math.random() * colors.length)],
          status: 1
        });
      }
    }

    this.setData({ bricks });
  },

  resetBallPosition() {
    const { gameArea, paddle } = this.data;
    if (gameArea.width > 0 && gameArea.height > 0) {
      this.setData({
        'ball.x': (gameArea.width - this.data.ball.size) / 2,
        'ball.y': gameArea.height - paddle.height - this.data.ball.size - 10,
        'ball.dx': 2,
        'ball.dy': -2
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
    if (this.data.animationFrame) {
      clearTimeout(this.data.animationFrame);
    }
  },

  resetGame() {
    this.setData({ score: 0, gameRunning: false, gamePaused: false });
    if (this.data.animationFrame) {
      clearTimeout(this.data.animationFrame);
    }
    this.initBricks();
    this.resetBallPosition();
  },

  gameLoop() {
    if (!this.data.gameRunning || this.data.gamePaused) return;

    this.updateBallPosition();
    this.checkCollisions();

    const animationFrame = setTimeout(() => this.gameLoop(), 16);
    this.setData({ animationFrame });
  },

  updateBallPosition() {
    const { ball, gameArea } = this.data;
    let newX = ball.x + ball.dx;
    let newY = ball.y + ball.dy;

    // 碰撞检测 - 左右边界
    if (newX < 0 || newX + ball.size > gameArea.width) {
      this.setData({ 'ball.dx': -ball.dx });
    }

    // 碰撞检测 - 上边界
    if (newY < 0) {
      this.setData({ 'ball.dy': -ball.dy });
    }

    // 碰撞检测 - 下边界（游戏结束）
    if (newY + ball.size > gameArea.height) {
      this.gameOver();
      return;
    }

    // 更新球的位置
    this.setData({
      'ball.x': newX,
      'ball.y': newY
    });
  },

  checkCollisions() {
    this.checkPaddleCollision();
    this.checkBrickCollision();
  },

  checkPaddleCollision() {
    const { ball, paddle } = this.data;

    if (
      ball.y + ball.size >= paddle.y &&
      ball.y <= paddle.y + paddle.height &&
      ball.x + ball.size >= paddle.x &&
      ball.x <= paddle.x + paddle.width
    ) {
      // 碰撞 paddle，反弹
      this.setData({ 'ball.dy': -Math.abs(this.data.ball.dy) });

      // 根据碰撞位置调整球的水平速度
      const hitPosition = (ball.x + ball.size / 2) - (paddle.x + paddle.width / 2);
      const normalizedHitPosition = hitPosition / (paddle.width / 2);
      const speed = Math.sqrt(this.data.ball.dx * this.data.ball.dx + this.data.ball.dy * this.data.ball.dy);
      this.setData({
        'ball.dx': normalizedHitPosition * speed * 0.7
      });
    }
  },

  checkBrickCollision() {
    const { ball, bricks } = this.data;
    let hitBrick = false;

    for (let i = 0; i < bricks.length; i++) {
      const brick = bricks[i];
      if (brick.status === 1) {
        if (
          ball.x + ball.size >= brick.x &&
          ball.x <= brick.x + brick.width &&
          ball.y + ball.size >= brick.y &&
          ball.y <= brick.y + brick.height
        ) {
          // 碰撞砖块，反弹
          this.setData({ 'ball.dy': -this.data.ball.dy });
          
          // 标记砖块为已击中
          const newBricks = [...bricks];
          newBricks[i].status = 0;
          this.setData({ bricks: newBricks });
          
          // 增加得分
          this.setData({ score: this.data.score + 10 });
          
          hitBrick = true;
          break;
        }
      }
    }

    // 检查是否所有砖块都被击中
    if (!hitBrick) {
      const remainingBricks = bricks.filter(brick => brick.status === 1);
      if (remainingBricks.length === 0) {
        // 所有砖块都被击中，游戏胜利
        this.gameWin();
      }
    }
  },

  gameOver() {
    this.setData({ gameRunning: false });
    if (this.data.animationFrame) {
      cancelAnimationFrame(this.data.animationFrame);
    }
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

  gameWin() {
    this.setData({ gameRunning: false });
    if (this.data.animationFrame) {
      cancelAnimationFrame(this.data.animationFrame);
    }
    wx.showModal({
      title: '游戏胜利',
      content: `恭喜你！你的得分是: ${this.data.score}\n是否再玩一次？`,
      success: (res) => {
        if (res.confirm) {
          this.resetGame();
        }
      }
    });
  },

  // 触摸事件处理
  handleTouchMove(e) {
    const { gameArea, paddle } = this.data;
    const touchX = e.touches[0].clientX;
    
    // 计算 paddle 新位置
    let newX = touchX - paddle.width / 2;
    
    // 限制 paddle 在游戏区域内
    if (newX < 0) {
      newX = 0;
    } else if (newX > gameArea.width - paddle.width) {
      newX = gameArea.width - paddle.width;
    }
    
    this.setData({ 'paddle.x': newX });
  }
});