/* ============================================================
 * preload.js — 页面与主进程之间的安全桥
 * 只暴露有限的窗口操作与「区域剥离」能力，不向网页开放任何 Node 权限。
 * ============================================================ */
const { contextBridge, ipcRenderer } = require('electron');

// 窗口控制（主窗口专用）
contextBridge.exposeInMainWorld('winCtl', {
  minimize: () => ipcRenderer.send('win:minimize'),
  toggleMax: () => ipcRenderer.send('win:toggleMax'),
  close: () => ipcRenderer.send('win:close'),
  // 监听最大化状态变化（用于切换按钮图标/圆角）
  onMaxState: (cb) => {
    ipcRenderer.on('win:maxState', (event, isMax) => cb(isMax));
  }
});

// 导出/下载完成提示
contextBridge.exposeInMainWorld('__dl', {
  onDone: (cb) => {
    ipcRenderer.on('dl:done', (event, info) => cb(info));
  },
  open: (p) => ipcRenderer.send('dl:open', p)
});

// 区域剥离（直播用）：弹出独立窗口 / 关闭 / 状态同步 / 贴合卡片尺寸
contextBridge.exposeInMainWorld('__area', {
  open: (key) => ipcRenderer.send('area:open', key),
  close: (key) => ipcRenderer.send('area:close', key),
  // 主窗口把 DIY 工作台状态实时广播给所有剥离窗口
  postSync: (snapshot) => ipcRenderer.send('area:sync-out', snapshot),
  // 剥离窗口请求按卡片实际尺寸调整窗口大小（保持和主页面一模一样的大小比例）
  fit: (key, w, h) => ipcRenderer.send('area:fit', key, w, h),
  // 剥离窗口等比缩放：把新的窗口坐标/尺寸交给主进程生效
  resize: (geo) => ipcRenderer.send('area:resize', geo),
  // 剥离窗口移动（右上角拖动按钮专用）
  move: (pos) => ipcRenderer.send('area:move', pos),
  // 剥离窗口接收主窗口同步数据
  onSync: (cb) => {
    const h = (event, snap) => cb(snap);
    ipcRenderer.on('area:sync-in', h);
    return () => ipcRenderer.removeListener('area:sync-in', h);
  },
  // 剥离窗口被意外关闭时，主窗口收到通知，把对应开关归位
  onLost: (cb) => {
    const h = (event, key) => cb(key);
    ipcRenderer.on('area:lost', h);
    return () => ipcRenderer.removeListener('area:lost', h);
  }
});

// 桌面悬浮球：主窗口把 DIY 硬件总价推过去（只读显示，悬浮球不可关闭）
contextBridge.exposeInMainWorld('__float', {
  update: (payload) => ipcRenderer.send('float:value', payload),
  ready: () => ipcRenderer.send('float:ready'),
  onValue: (cb) => {
    const h = (event, payload) => cb(payload);
    ipcRenderer.on('float:value', h);
    return () => ipcRenderer.removeListener('float:value', h);
  }
});