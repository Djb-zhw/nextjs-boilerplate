/* ============================================================
 * DIY电脑配机工具 - 桌面版程序壳（主进程）
 * 设计要点（用户明确要求）：
 *   1. 纯离线运行，不联网、不起本地服务器
 *   2. 数据绝不写 C 盘：程序数据(userData)与下载文件都放在
 *      程序文件夹旁边的 data 目录，跟随程序所在盘符
 *   3. 无边框无缝窗口：frame:false + transparent，四角圆角
 *      由页面 CSS 绘制，窗口最小化/最大化/关闭按钮自绘在右上角
 *   4. 每台电脑各存各的，互不共享；转移数据用网页版的「备份/恢复」
 * ============================================================ */
const { app, BrowserWindow, session, ipcMain, screen, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

// 基准目录：打包后=exe所在目录；开发调试=本文件夹
const baseDir = app.isPackaged ? path.dirname(process.execPath) : __dirname;
const dataDir = path.join(baseDir, 'data');
const downloadDir = path.join(dataDir, 'downloads');

// 关键：把程序全部数据（型号库/报价/配置单/缓存）重定向到 data 目录
app.setPath('userData', dataDir);

// 防止同一个程序被打开两份（员工双击多次只出一个窗口）
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    // 先建好数据/下载目录
    try { fs.mkdirSync(downloadDir, { recursive: true }); } catch (e) {}

    // 导出文件：弹出系统「另存为」让你自选位置；同一时刻只弹一个保存框，
    // 前一个尚未选完时新来的导出自动静默保存到 data/downloads（杜绝双弹窗/连点叠框）
    // 默认文件名去重：同名文件已存在时自动加「(1)(2)…」，
    // 否则用户点「保存」后 Windows 还会再弹一个「确认另存为」，看起来像弹了两次
    const uniquePath = (dir, name) => {
      const safe = name || '下载';
      const ext = path.extname(safe);
      const base = ext ? safe.slice(0, -ext.length) : safe;
      let p = path.join(dir, safe);
      let i = 1;
      while (fs.existsSync(p)) { p = path.join(dir, base + ' (' + i + ')' + ext); i++; }
      return p;
    };
    let dlDialogOpen = false;     // 保存框是否正打开（打开中：新导出一律静默，杜绝双弹窗）
    let dlDialogClosedAt = 0;  // 上次关闭时间戳（关闭后 1.2 秒内也静默，防连点连击）
    session.defaultSession.on('will-download', (event, item, webContents) => {
      const saveSilent = () => {
        try { item.setSavePath(path.join(downloadDir, item.getFilename())); } catch (e) {}
      };
      const now = Date.now();
      if (dlDialogOpen || (dlDialogClosedAt > 0 && now - dlDialogClosedAt < 1200)) { saveSilent(); return; }
      dlDialogOpen = true;
      const w = webContents ? BrowserWindow.fromWebContents(webContents) : null;
      try {
        // 同步弹保存框：本地小文件瞬间就收完，异步回调里再设路径会让下载卡在 progressing
        const savePath = dialog.showSaveDialogSync(w, {
          title: '保存文件',
          defaultPath: uniquePath(downloadDir, item.getFilename())
        });
        dlDialogOpen = false;
        dlDialogClosedAt = Date.now();
        if (!savePath) {
          try { item.cancel(); } catch (e) {}
          return;
        }
        try { item.setSavePath(savePath); } catch (e) {}
      } catch (e) {
        dlDialogOpen = false;
        dlDialogClosedAt = Date.now();
        saveSilent();
      }
      // 完成后轻提示：文件名 + 一键打开所在文件夹（非弹窗）
      item.once('done', (ev, state) => {
        try {
          if (state === 'completed' && webContents && !webContents.isDestroyed()) {
            webContents.send('dl:done', { name: item.getFilename(), path: item.getSavePath() });
          }
        } catch (e) {}
      });
    });
    // 打开"导出文件"所在文件夹
    ipcMain.on('dl:open', (e, p) => {
      try { shell.openPath(p ? path.dirname(String(p)) : downloadDir); } catch (err) {}
    });

    const win = new BrowserWindow({
      width: 1500,
      height: 950,
      minWidth: 1100,
      minHeight: 700,
      title: 'DIY电脑配机工具',
      icon: path.join(__dirname, 'www', 'icon.png'),
      // 无边框 + 透明：四角圆角由页面CSS绘制；最大化时去掉圆角
      // hasShadow:false 关闭系统自带的"方形投影"（它会忽略圆角、在圆角外露出直角灰影），
      // 阴影全部由页面 CSS 自绘（会跟随圆角）
      frame: false,
      transparent: true,
      hasShadow: false,
      resizable: true,
      maximizable: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.join(__dirname, 'preload.js')
      }
    });

    // 页面内的窗口控制按钮 → 主进程动作
    ipcMain.on('win:minimize', (e) => {
      const w = BrowserWindow.fromWebContents(e.sender); if (w) w.minimize();
    });
    ipcMain.on('win:toggleMax', (e) => {
      const w = BrowserWindow.fromWebContents(e.sender);
      if (!w) return;
      if (w.isMaximized()) w.unmaximize(); else w.maximize();
    });
    ipcMain.on('win:close', (e) => {
      const w = BrowserWindow.fromWebContents(e.sender); if (w) w.close();
    });

    /* ---------- 区域剥离（直播用）：DIY / 兼容性校验 / 型号详情 弹出为独立窗口 ---------- */
    const DETACH_CFG = {
      diy:    { title: 'DIY 配单表（剥离）', w: 1500, h: 950, minWidth: 700,  minHeight: 480 },
      compat: { title: '兼容性校验（剥离）', w: 1500, h: 950, minWidth: 300,  minHeight: 200 },
      detail: { title: '型号详情（剥离）',   w: 1500, h: 950, minWidth: 320,  minHeight: 240 }
    };
    const detachWins = {}; // key → BrowserWindow（同一区域只保留一个）

    const openDetachWindow = (key) => {
      const cfg = DETACH_CFG[key];
      if (!cfg) return;
      const existing = detachWins[key];
      if (existing && !existing.isDestroyed()) { existing.focus(); return; }
      const detachWin = new BrowserWindow({
        width: cfg.w, height: cfg.h,
        minWidth: cfg.minWidth, minHeight: cfg.minHeight,
        title: cfg.title,
        icon: path.join(__dirname, 'www', 'icon.png'),
        // 与主窗口同一套「高级圆角窗」风格：无边框 + 透明 + 取消系统方形投影
        frame: false,
        transparent: true,
        hasShadow: false,
        closable: false,          // 剥离窗口禁止手动关闭，只能从主程序设置面板的开关收回去
        resizable: false,         // 尺寸由内容自动贴合（见 area:fit）
        autoHideMenuBar: true,
        show: false,
        webPreferences: {
          contextIsolation: true,
          nodeIntegration: false,
          preload: path.join(__dirname, 'preload.js')
        }
      });
      detachWin.once('ready-to-show', () => detachWin.show());
      detachWin.loadFile(path.join(__dirname, 'www', 'index.html'), { query: { detach: key } });
      detachWin.on('closed', () => {
        detachWins[key] = null;
        // 若剥离窗口被意外关闭（理论上不会），通知主窗口把对应开关归位
        if (win && !win.isDestroyed()) { try { win.webContents.send('area:lost', key); } catch (e) {} }
      });
      detachWins[key] = detachWin;
    };

    ipcMain.on('area:open', (e, key) => openDetachWindow(String(key)));
    ipcMain.on('area:close', (e, key) => {
      const w = detachWins[key];
      if (w && !w.isDestroyed()) {
        // closable:false 会连程序自身的 close() 一起挡掉，必须先解锁再关闭
        try { w.setClosable(true); } catch (err) {}
        w.close();
      }
    });
    // 主窗口 → 全部剥离窗口：实时广播 DIY 工作台状态
    ipcMain.on('area:sync-out', (e, snapshot) => {
      Object.keys(detachWins).forEach((k) => {
        const dw = detachWins[k];
        if (dw && !dw.isDestroyed()) { try { dw.webContents.send('area:sync-in', snapshot); } catch (err) {} }
      });
    });
    // 剥离窗口内容测量完毕后，请求窗口贴合卡片尺寸（app 端已把所需边带算进尺寸）
    ipcMain.on('area:fit', (e, key, cw, ch) => {
      const dw = detachWins[key];
      if (!dw || dw.isDestroyed()) return;
      const wa = screen.getPrimaryDisplay().workAreaSize;
      const mn = dw.getMinimumSize();
      const w = Math.max(mn[0], Math.min(Math.round(cw), wa.width - 24));
      const h = Math.max(mn[1], Math.min(Math.round(ch), wa.height - 40));
      const [curW, curH] = dw.getSize();
      const [cx, cy] = dw.getPosition();
      // 居中对齐收缩，再把窗口“粘”到适合的尺寸
      dw.setSize(w, h, false);
      let nx = Math.round(cx + (curW - w) / 2);
      let ny = Math.round(cy + (curH - h) / 2);
      // 避免盖住主窗口右上角的窗口控制按钮：剥离窗口顶部至少低于主窗口顶栏
      if (win && !win.isDestroyed()) {
        const mb = win.getBounds();
        if (ny < mb.y + 86) ny = mb.y + 86;
      }
      dw.setPosition(nx, ny);
    });
    // 剥离窗口等比缩放：任意边/角拖拽 → 窗口保持基准宽高比（内容 zoom 同步等比）
    ipcMain.on('area:resize', (e, geo) => {
      const dw = BrowserWindow.fromWebContents(e.sender);
      if (!dw || dw.isDestroyed()) return;
      const wa = screen.getPrimaryDisplay().workAreaSize;
      const mn = dw.getMinimumSize();
      const bw = dw._base ? dw._base.w : mn[0], bh = dw._base ? dw._base.h : mn[1];
      let w = Math.max(mn[0], Math.min(Math.round(geo.w), wa.width - 16));
      let h = Math.round(w * bh / bw);   // 严格维持基准宽高比
      if (h > wa.height - 24) { h = wa.height - 24; w = Math.max(mn[0], Math.round(h * bw / bh)); }
      dw.setBounds({ x: Math.round(geo.left), y: Math.round(geo.top), width: w, height: h }, false);
    });
    // 剥离窗口移动：普通剥离窗口用绝对坐标；卫星按钮用增量并带动父窗口一起移动
    ipcMain.on('area:move', (e, mv) => {
      const sender = BrowserWindow.fromWebContents(e.sender);
      if (!sender || sender.isDestroyed()) return;
      if (sender._parent) {   // 卫星按钮：移动父窗口，并让卫星继续贴父窗口右上角外侧
        const par = sender._parent;
        if (!par || par.isDestroyed()) return;
        const b = par.getBounds();
        par.setPosition(b.x + (mv.dl || 0), b.y + (mv.dt || 0), false);
        const nb = par.getBounds();
        const wa = screen.getPrimaryDisplay().workAreaSize;
        let x = nb.x + nb.width + sender._offset.dx;
        if (x + sender.getBounds().width > wa.width) x = nb.x - sender._offset.dx - sender.getBounds().width;
        sender.setBounds({ x: Math.max(0, x), y: nb.y + sender._offset.dy });
      } else {
        sender.setPosition(Math.round(mv.left), Math.round(mv.top), false);
      }
    });
    // 最大化/还原时通知页面（用来去掉圆角/切换图标）
    win.on('maximize', () => { try { win.webContents.send('win:maxState', true); } catch (e) {} });
    win.on('unmaximize', () => { try { win.webContents.send('win:maxState', false); } catch (e) {} });
    // 主窗口关闭 → 剥离窗口跟随一起关闭（整个程序退出）
    win.on('closed', () => {
      Object.keys(detachWins).forEach((k) => {
        const dw = detachWins[k];
        if (dw && !dw.isDestroyed()) {
          try { dw.setClosable(true); } catch (e) {}   // 先解锁再关闭
          try { dw.close(); } catch (e) {}
        }
      });
    });

    /* ---------- 桌面悬浮球：常驻小圆球，显示 DIY 硬件总价；不可关闭，随软件退出 ---------- */
    const floatStateFile = path.join(dataDir, 'float-state.json');
    let floatState = {};
    try { Object.assign(floatState, JSON.parse(fs.readFileSync(floatStateFile, 'utf8'))); } catch (e) {}
    const saveFloatState = () => { try { fs.writeFileSync(floatStateFile, JSON.stringify({ x: floatState.x, y: floatState.y })); } catch (e) {} };
    let floatWin = null;
    let floatPayload = null;
    let appQuitting = false;
    app.on('before-quit', () => { appQuitting = true; });

    const pushFloat = (payload) => {
      floatPayload = payload;
      if (floatWin && !floatWin.isDestroyed()) {
        try { floatWin.webContents.send('float:value', payload); } catch (e) {}
      }
    };
    const closeFloat = () => {
      if (floatWin && !floatWin.isDestroyed()) { try { floatWin.destroy(); } catch (e) {} }
      floatWin = null;
    };
    const createFloat = () => {
      if (floatWin && !floatWin.isDestroyed()) return;
      const wa = screen.getPrimaryDisplay().workAreaSize;
      const FW = 380, FH = 220;
      let fx = Number.isFinite(floatState.x) ? floatState.x : (wa.width - FW - 24);
      let fy = Number.isFinite(floatState.y) ? floatState.y : (wa.height - FH - 96);
      // 防止换显示器/改分辨率/旧位置导致跑出屏幕
      if (fx < 0) fx = wa.width - FW - 24;
      if (fy < 0) fy = wa.height - FH - 96;
      fx = Math.min(fx, wa.width - FW - 12);
      fy = Math.min(fy, wa.height - FH - 12);
      floatWin = new BrowserWindow({
        width: FW, height: FH,
        x: Math.round(fx), y: Math.round(fy),
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        hasShadow: false,
        resizable: false,
        minimizable: false,
        maximizable: false,
        fullscreenable: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        show: false,
        title: '硬件总价悬浮球',
        webPreferences: {
          contextIsolation: true,
          nodeIntegration: false,
          preload: path.join(__dirname, 'preload.js')
        }
      });
      try { floatWin.setAlwaysOnTop(true, 'screen-saver'); } catch (e) {}
      try { floatWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true }); } catch (e) {}
      floatWin.loadFile(path.join(__dirname, 'www', 'float.html'));
      floatWin.once('ready-to-show', () => {
        try { floatWin.showInactive(); } catch (e) {}
        if (floatPayload) pushFloat(floatPayload);
      });
      floatWin.webContents.on('did-finish-load', () => { if (floatPayload) pushFloat(floatPayload); });
      floatWin.on('moved', () => {
        if (!floatWin || floatWin.isDestroyed()) return;
        const b = floatWin.getBounds();
        floatState.x = b.x; floatState.y = b.y;
        saveFloatState();
      });
      // 悬浮球不允许被关闭（Alt+F4 / 关闭命令一律吞掉），只能随软件退出
      floatWin.on('close', (e) => { if (!appQuitting) e.preventDefault(); });
      floatWin.on('closed', () => { floatWin = null; });
    };

    ipcMain.on('float:value', (e, payload) => pushFloat(payload));
    ipcMain.on('float:ready', () => { if (floatPayload) pushFloat(floatPayload); });

    // 主窗口关闭 → 悬浮球一起退出；软件运行期间悬浮球始终存在（没有关闭入口）
    win.on('closed', () => closeFloat());
    createFloat();

    win.loadFile(path.join(__dirname, 'www', 'index.html'));
    // 开发调试期（设置了 DIY_DEV 环境变量时）自动打开控制台；平时/正式版不打开
    if (!app.isPackaged && process.env.DIY_DEV === '1') win.webContents.openDevTools();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}