/* ============================================================
 * diyBaseDB — 第一层：基础参数库（IndexedDB）
 * 存放公开的硬件型号参数 + 用户手动入库的零件，只读为主只增不改
 * 与第二层商家库存库（localStorage）完全独立
 *
 * v2 变更（20260916）：
 *   - 去掉 keyPath autoIncrement，让 seed 字符串 id + 用户数字 id 直接做主键
 *   - 索引 'model' 改名 'name'（与 seed 条目字段对齐）
 *   - add/bulkAdd 改为透传 item 全部字段（不再挑字段重构成 model/brand/specs）
 *   - 新增 bulkUpsert（put 覆盖同 id，供 seed 自动填充用）
 *   - 新增 isEmpty（首次迁移判断用）
 *   - onupgradeneeded 处理 v1→v2 升级：删旧表重建（数据从 localStorage 重灌，不丢）
 * ============================================================ */
(function (global) {
  'use strict';

  const DB_NAME = 'diy_base_db';
  const DB_VERSION = 3;

  // 10 个分类表
  const STORES = [
    'cpu_specs', 'gpu_specs', 'mb_specs', 'ram_specs',
    'ssd_specs', 'psu_specs', 'cooler_specs', 'fan_specs',
    'case_specs', 'acc_specs'
  ];

  // 型号图片表：存 Blob，型号对象里只放 id 引用（图片绝不进 localStorage，避开 5MB 上限）
  const IMG_STORE = 'images';

  // 分类 key → 表名
  const catToStore = {
    cpu: 'cpu_specs', gpu: 'gpu_specs', mb: 'mb_specs',
    ram: 'ram_specs', ssd: 'ssd_specs', psu: 'psu_specs',
    cooler: 'cooler_specs', fan: 'fan_specs',
    case: 'case_specs', acc: 'acc_specs'
  };

  let db = null;
  let initPromise = null;

  /* ---------- 初始化数据库 ---------- */
  function initDB() {
    if (initPromise) return initPromise;
    initPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (e) => {
        const database = e.target.result;
        const oldVersion = e.oldVersion || 0;
        STORES.forEach(storeName => {
          // v1→v2 升级：删旧表（v1 用 autoIncrement + model 索引）重建
          if (oldVersion < 2 && database.objectStoreNames.contains(storeName)) {
            database.deleteObjectStore(storeName);
          }
          if (!database.objectStoreNames.contains(storeName)) {
            // v2：keyPath:'id' 不再 autoIncrement，让 seed 字符串 id + 用户数字 id 直接做主键
            const store = database.createObjectStore(storeName, { keyPath: 'id' });
            store.createIndex('name', 'name', { unique: false });
            store.createIndex('brand', 'brand', { unique: false });
            store.createIndex('source', 'source', { unique: false });
          }
        });

        // v3：型号图片表（v2→v3 升级时只新增这一张，不动上面 10 张分类表）
        if (!database.objectStoreNames.contains(IMG_STORE)) {
          const imgStore = database.createObjectStore(IMG_STORE, { keyPath: 'id' });
          imgStore.createIndex('partKey', 'partKey', { unique: false });
        }
      };

      req.onsuccess = (e) => {
        db = e.target.result;
        resolve(db);
      };

      req.onerror = (e) => {
        console.error('IndexedDB 打开失败:', e.target.error);
        reject(e.target.error);
      };
    });
    return initPromise;
  }

  /* ---------- 通用操作 ---------- */
  function getStore(storeName, mode) {
    return db.transaction(storeName, mode).objectStore(storeName);
  }

  function promisifyReq(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /* ---------- 新增（透传 item 全部字段，重复主键会报错）---------- */
  async function add(category, item) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const record = {
      ...item,
      source: item.source || 'manual',
      updatedAt: Date.now()
    };
    const store = getStore(storeName, 'readwrite');
    return promisifyReq(store.add(record));
  }

  /* ---------- 批量新增（透传，重复主键会报错）---------- */
  async function bulkAdd(category, items) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      let count = 0;
      items.forEach(item => {
        const record = {
          ...item,
          source: item.source || 'manual',
          updatedAt: Date.now()
        };
        store.add(record);
        count++;
      });
      tx.oncomplete = () => resolve(count);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  /* ---------- 批量 upsert（put 覆盖同 id，供 seed 自动填充/迁移用）---------- */
  async function bulkUpsert(category, items) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      let count = 0;
      items.forEach(item => {
        const record = {
          ...item,
          source: item.source || 'seed',
          updatedAt: Date.now()
        };
        store.put(record);  // put 覆盖同 id
        count++;
      });
      tx.oncomplete = () => resolve(count);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  /* ---------- 按 ID 获取 ---------- */
  async function getById(category, id) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const store = getStore(storeName, 'readonly');
    return promisifyReq(store.get(id));
  }

  /* ---------- 按型号搜索（精确匹配） ---------- */
  async function getByModel(category, model) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const store = getStore(storeName, 'readonly');
    const index = store.index('model');
    return promisifyReq(index.getAll(model));
  }

  /* ---------- 关键词搜索 ---------- */
  async function search(category, keyword, limit) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    limit = limit || 50;
    const store = getStore(storeName, 'readonly');
    return new Promise((resolve, reject) => {
      const results = [];
      const kw = (keyword || '').toLowerCase().trim();
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor || results.length >= limit) {
          resolve(results);
          return;
        }
        const record = cursor.value;
        const model = (record.model || '').toLowerCase();
        const brand = (record.brand || '').toLowerCase();
        if (model.includes(kw) || brand.includes(kw)) {
          results.push(record);
        }
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });
  }

  /* ---------- 获取分类全部数据 ---------- */
  async function getAll(category) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const store = getStore(storeName, 'readonly');
    return promisifyReq(store.getAll());
  }

  /* ---------- 分页获取 ---------- */
  async function getPage(category, page, pageSize) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    page = page || 1;
    pageSize = pageSize || 20;
    const store = getStore(storeName, 'readonly');
    return new Promise((resolve, reject) => {
      const results = [];
      const skip = (page - 1) * pageSize;
      let count = 0;
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) {
          resolve({ items: results, total: count });
          return;
        }
        count++;
        if (count > skip && results.length < pageSize) {
          results.push(cursor.value);
        }
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });
  }

  /* ---------- 更新 ---------- */
  async function update(category, id, updates) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const store = getStore(storeName, 'readwrite');
    const record = await promisifyReq(store.get(id));
    if (!record) return null;
    Object.assign(record, updates, { updatedAt: Date.now() });
    await promisifyReq(store.put(record));
    return record;
  }

  /* ---------- 删除 ---------- */
  async function remove(category, id) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const store = getStore(storeName, 'readwrite');
    return promisifyReq(store.delete(id));
  }

  /* ---------- 清空分类 ---------- */
  async function clearCategory(category) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const store = getStore(storeName, 'readwrite');
    return promisifyReq(store.clear());
  }

  /* ---------- 统计数量 ---------- */
  async function count(category) {
    await initDB();
    const storeName = catToStore[category];
    if (!storeName) throw new Error('未知分类: ' + category);
    const store = getStore(storeName, 'readonly');
    return promisifyReq(store.count());
  }

  /* ---------- 判断分类是否为空（首次迁移判断用）---------- */
  async function isEmpty(category) {
    const c = await count(category);
    return c === 0;
  }

  /* ---------- 获取所有分类统计 ---------- */
  async function getStats() {
    await initDB();
    const stats = {};
    for (const cat of Object.keys(catToStore)) {
      stats[cat] = await count(cat);
    }
    return stats;
  }

  /* ---------- 检查数据库是否可用 ---------- */
  function isAvailable() {
    return typeof indexedDB !== 'undefined';
  }

  /* ============================================================
   * 型号图片（独立表，Blob 存储）
   * 型号对象里只保留 imgIds 数组；图片本体永远不写进 localStorage 影子
   * 图片与型号的关联只靠 imgIds，不存 partKey，新增型号前也能先暂存图片
   * ============================================================ */

  /* 保存一张图片，返回带 id 的记录 */
  async function putImage({ blob, w, h }) {
    await initDB();
    const id = 'img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    const record = { id, blob, w, h, createdAt: Date.now() };
    const store = getStore(IMG_STORE, 'readwrite');
    await promisifyReq(store.put(record));
    return record;
  }

  /* 按 id 列表批量取图片（保持传入顺序，已删除的自动跳过） */
  async function getImagesByIds(ids) {
    await initDB();
    if (!Array.isArray(ids) || !ids.length) return [];
    const store = getStore(IMG_STORE, 'readonly');
    const out = [];
    for (const id of ids) {
      try {
        const rec = await promisifyReq(store.get(id));
        if (rec) out.push(rec);
      } catch (e) {}
    }
    return out;
  }

  /* 按原 id 写入一张图片（备份恢复用：保留 id，才能对上型号里的 imgIds 引用） */
  async function putImageRecord({ id, blob, w, h, createdAt }) {
    await initDB();
    if (!id || !blob) throw new Error('图片记录缺少 id 或 blob');
    const record = { id, blob, w: w || 0, h: h || 0, createdAt: createdAt || Date.now() };
    const store = getStore(IMG_STORE, 'readwrite');
    await promisifyReq(store.put(record));
    return record;
  }

  /* 删除单张图片 */
  async function deleteImage(id) {
    await initDB();
    const store = getStore(IMG_STORE, 'readwrite');
    return promisifyReq(store.delete(id));
  }

  /* 取图片表中全部记录（用于清理已删除型号的孤儿图片） */
  async function getAllImages() {
    await initDB();
    const store = getStore(IMG_STORE, 'readonly');
    return promisifyReq(store.getAll());
  }

  /* ---------- 导出 API ---------- */
  global.diyBaseDB = {
    init: initDB,
    add,
    bulkAdd,
    bulkUpsert,
    getById,
    getByModel,
    search,
    getAll,
    getPage,
    update,
    remove,
    clearCategory,
    count,
    isEmpty,
    getStats,
    isAvailable,
    putImage,
    putImageRecord,
    getImagesByIds,
    deleteImage,
    getAllImages,
    categories: Object.keys(catToStore)
  };

})(window);
