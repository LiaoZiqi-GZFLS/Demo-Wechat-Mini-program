// 2048.js
Page({
  data: {
    score: 0,
    grid: [],
    tileColors: {
      2: '#eee4da',
      4: '#ede0c8',
      8: '#f2b179',
      16: '#f59563',
      32: '#f67c5f',
      64: '#f65e3b',
      128: '#edcf72',
      256: '#edcc61',
      512: '#edc850',
      1024: '#edc53f',
      2048: '#edc22e',
      4096: '#3c3a32',
      8192: '#3c3a32'
    },
    gameRunning: false,
    touchStart: {
      x: 0,
      y: 0
    }
  },

  onLoad() {
    // 初始化游戏
    this.initGame();
  },

  onShow() {
    // 页面显示时的操作
  },

  initGame() {
    // 初始化游戏网格
    const grid = Array(16).fill(0);
    this.setData({ grid, score: 0, gameRunning: false });
  },

  startGame() {
    // 开始游戏
    this.initGame();
    this.generateRandomTile();
    this.generateRandomTile();
    this.setData({ gameRunning: true });
  },

  resetGame() {
    // 重置游戏
    this.startGame();
  },

  generateRandomTile() {
    // 生成随机数字方块
    const { grid } = this.data;
    const emptyCells = [];

    // 找出所有空单元格
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] === 0) {
        emptyCells.push(i);
      }
    }

    if (emptyCells.length > 0) {
      // 随机选择一个空单元格
      const randomIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      // 90% 概率生成 2，10% 概率生成 4
      const value = Math.random() < 0.9 ? 2 : 4;
      
      // 更新网格
      const newGrid = [...grid];
      newGrid[randomIndex] = value;
      this.setData({ grid: newGrid });
    }
  },

  handleTouchStart(e) {
    // 触摸开始事件
    const touch = e.touches[0];
    this.setData({
      'touchStart.x': touch.clientX,
      'touchStart.y': touch.clientY
    });
  },

  handleTouchEnd(e) {
    // 触摸结束事件
    if (!this.data.gameRunning) return;

    const touch = e.changedTouches[0];
    const touchStart = this.data.touchStart;
    
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;

    // 确定滑动方向
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // 水平滑动
      if (Math.abs(deltaX) > 20) {
        if (deltaX > 0) {
          this.moveRight();
        } else {
          this.moveLeft();
        }
      }
    } else {
      // 垂直滑动
      if (Math.abs(deltaY) > 20) {
        if (deltaY > 0) {
          this.moveDown();
        } else {
          this.moveUp();
        }
      }
    }
  },

  moveLeft() {
    const { grid, score } = this.data;
    let newGrid = [...grid];
    let newScore = score;
    let moved = false;

    for (let row = 0; row < 4; row++) {
      const rowStart = row * 4;
      const rowEnd = rowStart + 4;
      const rowCells = newGrid.slice(rowStart, rowEnd).filter(cell => cell !== 0);
      
      // 合并相同数字
      for (let i = 0; i < rowCells.length - 1; i++) {
        if (rowCells[i] === rowCells[i + 1]) {
          rowCells[i] *= 2;
          newScore += rowCells[i];
          rowCells.splice(i + 1, 1);
          moved = true;
        }
      }
      
      // 填充空单元格
      while (rowCells.length < 4) {
        rowCells.push(0);
      }
      
      // 更新网格
      for (let i = 0; i < 4; i++) {
        if (newGrid[rowStart + i] !== rowCells[i]) {
          newGrid[rowStart + i] = rowCells[i];
          moved = true;
        }
      }
    }

    if (moved) {
      this.setData({ grid: newGrid, score: newScore });
      this.generateRandomTile();
      this.checkGameOver();
    }
  },

  moveRight() {
    const { grid, score } = this.data;
    let newGrid = [...grid];
    let newScore = score;
    let moved = false;

    for (let row = 0; row < 4; row++) {
      const rowStart = row * 4;
      const rowEnd = rowStart + 4;
      const rowCells = newGrid.slice(rowStart, rowEnd).filter(cell => cell !== 0);
      
      // 合并相同数字
      for (let i = rowCells.length - 1; i > 0; i--) {
        if (rowCells[i] === rowCells[i - 1]) {
          rowCells[i] *= 2;
          newScore += rowCells[i];
          rowCells.splice(i - 1, 1);
          moved = true;
        }
      }
      
      // 填充空单元格
      while (rowCells.length < 4) {
        rowCells.unshift(0);
      }
      
      // 更新网格
      for (let i = 0; i < 4; i++) {
        if (newGrid[rowStart + i] !== rowCells[i]) {
          newGrid[rowStart + i] = rowCells[i];
          moved = true;
        }
      }
    }

    if (moved) {
      this.setData({ grid: newGrid, score: newScore });
      this.generateRandomTile();
      this.checkGameOver();
    }
  },

  moveUp() {
    const { grid, score } = this.data;
    let newGrid = [...grid];
    let newScore = score;
    let moved = false;

    for (let col = 0; col < 4; col++) {
      const colCells = [];
      for (let row = 0; row < 4; row++) {
        const cell = newGrid[row * 4 + col];
        if (cell !== 0) {
          colCells.push(cell);
        }
      }
      
      // 合并相同数字
      for (let i = 0; i < colCells.length - 1; i++) {
        if (colCells[i] === colCells[i + 1]) {
          colCells[i] *= 2;
          newScore += colCells[i];
          colCells.splice(i + 1, 1);
          moved = true;
        }
      }
      
      // 填充空单元格
      while (colCells.length < 4) {
        colCells.push(0);
      }
      
      // 更新网格
      for (let row = 0; row < 4; row++) {
        if (newGrid[row * 4 + col] !== colCells[row]) {
          newGrid[row * 4 + col] = colCells[row];
          moved = true;
        }
      }
    }

    if (moved) {
      this.setData({ grid: newGrid, score: newScore });
      this.generateRandomTile();
      this.checkGameOver();
    }
  },

  moveDown() {
    const { grid, score } = this.data;
    let newGrid = [...grid];
    let newScore = score;
    let moved = false;

    for (let col = 0; col < 4; col++) {
      const colCells = [];
      for (let row = 0; row < 4; row++) {
        const cell = newGrid[row * 4 + col];
        if (cell !== 0) {
          colCells.push(cell);
        }
      }
      
      // 合并相同数字
      for (let i = colCells.length - 1; i > 0; i--) {
        if (colCells[i] === colCells[i - 1]) {
          colCells[i] *= 2;
          newScore += colCells[i];
          colCells.splice(i - 1, 1);
          moved = true;
        }
      }
      
      // 填充空单元格
      while (colCells.length < 4) {
        colCells.unshift(0);
      }
      
      // 更新网格
      for (let row = 0; row < 4; row++) {
        if (newGrid[row * 4 + col] !== colCells[3 - row]) {
          newGrid[row * 4 + col] = colCells[3 - row];
          moved = true;
        }
      }
    }

    if (moved) {
      this.setData({ grid: newGrid, score: newScore });
      this.generateRandomTile();
      this.checkGameOver();
    }
  },

  checkGameOver() {
    const { grid } = this.data;
    
    // 检查是否有2048方块
    if (grid.includes(2048)) {
      // 游戏胜利
      this.gameWin();
      return;
    }
    
    // 检查是否有空单元格
    if (grid.includes(0)) {
      return; // 游戏继续
    }
    
    // 检查是否有可合并的相邻方块
    for (let i = 0; i < grid.length; i++) {
      const current = grid[i];
      
      // 检查右侧
      if (i % 4 < 3 && grid[i + 1] === current) {
        return; // 游戏继续
      }
      
      // 检查下方
      if (i < 12 && grid[i + 4] === current) {
        return; // 游戏继续
      }
    }
    
    // 游戏结束
    this.gameOver();
  },

  gameWin() {
    this.setData({ gameRunning: false });
    wx.showModal({
      title: '游戏胜利',
      content: `恭喜你！你的得分是: ${this.data.score}\n是否再玩一次？`,
      success: (res) => {
        if (res.confirm) {
          this.startGame();
        }
      }
    });
  },

  gameOver() {
    this.setData({ gameRunning: false });
    wx.showModal({
      title: '游戏结束',
      content: `你的得分是: ${this.data.score}\n是否重新开始？`,
      success: (res) => {
        if (res.confirm) {
          this.startGame();
        }
      }
    });
  }
});