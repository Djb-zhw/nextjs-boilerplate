/* ============================================================
 * dataService — 基础库统一管家层（v20260922：IndexedDB 为主 + localStorage 影子镜像）
 *
 * 职责：统一管理基础库（CPU/显卡/主板/内存/硬盘/电源/机箱/散热/风扇/配件）
 *       的读写，对外提供 loadCat/saveCat 等简单 API。
 *
 * 数据策略（主从分明，杜绝分叉）：
 *   - IndexedDB = 主数据源；localStorage = 影子镜像（同步写入的冷备份）
 *   - 写：saveCat 先写 localStorage（同步即时生效），再 await 写 IndexedDB
 *   - 读：loadCat 以 IndexedDB 为主，用户条目（数字 id）以 localStorage 影子为准
 *         （影子永远最新，若 IDB 写入失败/未落库，合并时自动找回并回写 IDB 自愈）
 *   - seed 内置型号（字符串 id）一律以 IndexedDB 为准，只由 seed-data.js 管理
 *
 * 统一规范：所有基础型号（手动入库 / Excel 导入 / 编辑 / 上架下架）一律经由
 *   dataService.saveCat 写入；用户条目 id 为数字时间戳，seed 条目为字符串 id。
 * ============================================================ */
(function (global) {
  'use strict';

  // 分类 key → localStorage storageKey 映射（localStorage 现为影子镜像：先写、防丢、自愈源）
  const CAT_KEYS = ['cpu','gpu','mb','ram','ssd','psu','case','cooler','fan','acc'];
  const STORAGE_KEYS = {
    cpu:'diy_cpu_parts', gpu:'diy_gpu_parts', mb:'diy_mb_parts',
    ram:'diy_ram_parts', ssd:'diy_ssd_parts', psu:'diy_psu_parts',
    case:'diy_case_parts', cooler:'diy_cooler_parts',
    fan:'diy_fan_parts', acc:'diy_acc_parts'
  };
  const CONVERGED_KEY = 'diy_idb_converged';   // '1' = 收敛迁移完成，读写只走 IndexedDB

  let IDB_READY = false;
  let initPromise = null;

  // 初始化：尝试打开 IndexedDB，失败则 IDB_READY=false（全走 localStorage）
  async function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      if (!global.diyBaseDB || !global.diyBaseDB.isAvailable()) return false;
      try {
        await global.diyBaseDB.init();
        IDB_READY = true;
        return true;
      } catch (e) {
        console.warn('[dataService] IndexedDB 不可用，降级 localStorage:', e);
        IDB_READY = false;
        return false;
      }
    })();
    return initPromise;
  }

  function isIDBReady() { return IDB_READY; }

  // 读：localStorage 影子为权威数据源（saveCat 每次先整表写 LS，永远最新），IndexedDB 兜底
  //  - LS 有合法数组（含空数组）：直接以 LS 为准——删除/编辑/新增/下架状态全部准确，杜绝 IDB 残留复活
  //  - LS 缺失/损坏：回退 IndexedDB 主数据（IDB 已由 saveCat 整表对齐，也不会有残留）
  //  - 回写自愈：把 LS 用户条目（数字 id）同步回 IDB，防 LS 丢失后 IDB 落后；seed 条目由 seed-data.js 管理
  async function loadCat(catKey) {
    const sk = STORAGE_KEYS[catKey];
    if (!sk) return [];
    let lsArr = [], lsValid = false;
    try {
      const raw = localStorage.getItem(sk);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) { lsArr = parsed; lsValid = true; }
      }
    } catch (e) {
      console.warn(`[dataService] loadCat(${catKey}) LS 解析失败:`, e);
    }
    if (lsValid) {
      if (IDB_READY) {
        const lsUserMap = new Map();
        lsArr.forEach(p => { if (p && p.id != null && /^\d+$/.test(String(p.id))) lsUserMap.set(String(p.id), p); });
        if (lsUserMap.size) {
          try { await global.diyBaseDB.bulkUpsert(catKey, Array.from(lsUserMap.values())); }
          catch (e) { console.warn(`[dataService] loadCat(${catKey}) 回写自愈失败:`, e); }
        }
      }
      return lsArr;
    }
    if (IDB_READY) {
      try {
        const arr = await global.diyBaseDB.getAll(catKey);
        return Array.isArray(arr) ? arr : [];
      } catch (e) {
        console.warn(`[dataService] loadCat(${catKey}) IDB 读取失败，返回空:`, e);
        return [];
      }
    }
    return [];
  }

  // 写：localStorage（影子，同步即时生效）+ IndexedDB（主数据，await 落库）
  // 先写 LS 再写 IDB：即使刷新前 IDB 事务未完成，LS 影子也保留最新状态供下次合并找回
  async function saveCat(catKey, arr) {
    const sk = STORAGE_KEYS[catKey];
    if (!sk) return;
    if (!Array.isArray(arr)) arr = [];
    // 影子副本（同步，即时生效）
    try { localStorage.setItem(sk, JSON.stringify(arr)); }
    catch (e) { console.warn(`[dataService] saveCat(${catKey}) LS 影子写入失败:`, e); }
    // 主数据 IndexedDB：整表对齐——先删除 IDB 中已不存在于新列表的条目（让"删除"真正落库，
    // 防刷新后已删型号从 IDB 残留复活），再全量写入
    if (IDB_READY) {
      try {
        let existing = [];
        try { existing = await global.diyBaseDB.getAll(catKey); } catch (e) {}
        if (Array.isArray(existing) && existing.length) {
          const arrIds = new Set(arr.map(p => (p && p.id != null) ? String(p.id) : null));
          const toDel = existing.filter(p => p && p.id != null && !arrIds.has(String(p.id)));
          if (toDel.length) {
            for (const p of toDel) {
              try { await global.diyBaseDB.remove(catKey, p.id); } catch (e) {}
            }
          }
        }
        await global.diyBaseDB.bulkUpsert(catKey, arr);
      }
      catch (e) { console.error(`[dataService] saveCat(${catKey}) IDB 写入失败（数据已暂存 localStorage 影子，刷新后可自愈）:`, e); }
    }
  }

  // 收敛迁移：把 localStorage 全部基础数据全量合并进 IndexedDB（覆盖同 id，seed 与用户条目都迁）
  // 安全规则：全部成功才置收敛标记 CONVERGED_KEY（失败不置位、不清 localStorage，可反复重试）
  async function migrateAllFromLS() {
    if (!IDB_READY) return false;
    if (localStorage.getItem(CONVERGED_KEY) === '1') return true;
    let ok = true;
    try {
      for (const cat of CAT_KEYS) {
        const sk = STORAGE_KEYS[cat];
        const raw = localStorage.getItem(sk);
        if (!raw) continue;
        let arr = [];
        try { arr = JSON.parse(raw); } catch (e) { continue; }
        if (!Array.isArray(arr) || !arr.length) continue;
        try {
          await global.diyBaseDB.bulkUpsert(cat, arr);
          console.log(`[dataService] 收敛迁移 ${cat}: ${arr.length} 条 → IndexedDB`);
        } catch (e) {
          ok = false;
          console.warn(`[dataService] 收敛迁移 ${cat} 失败:`, e);
        }
      }
    } catch (e) {
      console.error('[dataService] 收敛迁移异常:', e);
      return false;
    }
    if (ok) {
      localStorage.setItem(CONVERGED_KEY, '1');
      console.log('[dataService] 存储已收敛：IndexedDB 为唯一数据源，localStorage 保留为冷备份');
    }
    return ok;
  }

  // 重建 IndexedDB：先把当前 IndexedDB 完整备份到 localStorage，再清空重灌（不丢收敛后的新数据）
  async function rebuildIDB() {
    if (!IDB_READY) return false;
    try {
      for (const cat of CAT_KEYS) {
        const arr = await global.diyBaseDB.getAll(cat);
        if (Array.isArray(arr) && arr.length) {
          localStorage.setItem(STORAGE_KEYS[cat], JSON.stringify(arr));
        }
      }
      localStorage.removeItem(CONVERGED_KEY);
      for (const cat of CAT_KEYS) {
        await global.diyBaseDB.clearCategory(cat);
      }
      const ok = await migrateAllFromLS();
      if (ok) console.log('[dataService] IndexedDB 已重建并收敛');
      return ok;
    } catch (e) {
      console.error('[dataService] 重建失败:', e);
      return false;
    }
  }

  global.dataService = {
    init, isIDBReady,
    loadCat, saveCat,
    migrateAllFromLS, rebuildIDB,
    CAT_KEYS, STORAGE_KEYS
  };
})(window);
