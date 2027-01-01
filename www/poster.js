/* ============================================================
 * poster.js — 整机预设 · 自由设计画布（底图 + 文字层）
 *
 * 设计原则（按用户要求）：
 *   1. 不做任何"预设版式"——画面长什么样完全由上传的底图决定
 *   2. 画布尺寸 = 底图原始尺寸（不强制 1:1，不缩放变形）
 *   3. 文字层可自由新增 / 拖动 / 改字号 / 改颜色 / 改粗细 / 改对齐
 *   4. 文字里可用占位符，自动带入当前预设的型号与价格：{cpu} {gpu} {price} ...
 *   5. 导出按画布原尺寸的 2 倍出 PNG
 *
 * 数据存放：
 *   - 设计稿（底图 id + 图层）→ localStorage 'diy_poster_doc_v1'（店铺级，所有预设共用）
 *   - 底图本体 → IndexedDB images 表（复用 db.js，避免撑爆 localStorage）
 * ============================================================ */
(function (global) {
  'use strict';

  var DOC_KEY = 'diy_poster_doc_v1';
  var PRESET_CATS = ['cpu', 'mb', 'ram', 'ssd', 'gpu', 'psu', 'cooler', 'case', 'fan'];

  /* ---------------- 工具 ---------------- */
  function uid() { return 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ---------------- 占位符取值 ---------------- */
  function capOf(s) {
    var m = String(s || '').match(/(\d+)\s*(TB|GB|G|T)(?![A-Za-z])/i);
    if (!m) return '';
    return m[1] + (/t/i.test(m[2]) ? 'T' : 'G');
  }
  function presetVars(preset) {
    var parts = (preset && Array.isArray(preset.parts)) ? preset.parts : [];
    var v = { name: (preset && preset.name) || '', date: new Date().toISOString().slice(0, 10) };
    PRESET_CATS.forEach(function (c) {
      var r = parts.find(function (x) { return x && x.cat === c; });
      v[c] = (r && r.name) || '';
    });
    var total = parts.reduce(function (s, r) { return s + (Number(r && r.price) || 0); }, 0);
    v.price = total ? Number(total).toLocaleString('en-US') : '0';
    v.ramCap = capOf(v.ram);
    v.ssdCap = capOf(v.ssd);
    return v;
  }
  function fillText(tpl, vars) {
    return String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, function (all, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : all;
    });
  }

  /* ---------------- PSD 合成图提取（8 位 RGB / RGBA，raw 或 RLE） ----------------
     为什么自己写：浏览器不认 .psd，用户又常常直接丢 PSD。
     这里只取「合成图」，不要图层，够当底图用。其他位深/色彩模式明确报错。 */
  function packbits(src, off, out, outOff, len) {
    var i = off, o = outOff, end = outOff + len;
    while (o < end) {
      var n = (src[i] << 24) >> 24; i++;           // 有符号字节
      if (n >= 0) {
        var cnt = n + 1;
        for (var k = 0; k < cnt && o < end; k++) out[o++] = src[i++];
      } else if (n !== -128) {
        var c2 = 1 - n;
        var val = src[i++];
        for (var j = 0; j < c2 && o < end; j++) out[o++] = val;
      }
    }
    return i;
  }
  function psdComposite(buffer) {
    var dv = new DataView(buffer);
    var u8 = new Uint8Array(buffer);
    function str(off, n) { var s = ''; for (var i = 0; i < n; i++) s += String.fromCharCode(u8[off + i]); return s; }
    if (str(0, 4) !== '8BPS') throw new Error('不是 PSD 文件');
    var ver = dv.getUint16(4);
    if (ver !== 1 && ver !== 2) throw new Error('不认识的 PSD 版本');
    var big = ver === 2;                             // PSB：段长度 8 字节
    var channels = dv.getUint16(12);
    var height = dv.getUint32(14);
    var width = dv.getUint32(18);
    var depth = dv.getUint16(22);
    var mode = dv.getUint16(24);
    if (depth !== 8) throw new Error('只支持 8 位色深的 PSD（当前 ' + depth + ' 位）');
    if (mode !== 3) throw new Error('只支持 RGB 模式的 PSD（当前色彩模式 ' + mode + '）');
    var p = 26;
    var lenCM = dv.getUint32(p); p += 4 + lenCM;
    var lenIR = dv.getUint32(p); p += 4 + lenIR;
    if (big) { var hi = dv.getUint32(p), lo = dv.getUint32(p + 4); p += 8 + hi * 4294967296 + lo; }
    else { var lenLM = dv.getUint32(p); p += 4 + lenLM; }

    var comp = dv.getUint16(p); p += 2;              // 0=raw 1=RLE
    var ch = Math.min(channels, 4);
    var plane = width * height;
    var data = new Uint8Array(plane * ch);
    if (comp === 0) {
      for (var c = 0; c < ch; c++) {
        var base = p + c * plane;
        for (var i = 0; i < plane; i++) data[c * plane + i] = u8[base + i];
      }
    } else if (comp === 1) {
      // 行字节数表：channels * height 个（PSD 2 字节 / PSB 4 字节）
      var counts = [];
      for (var r = 0; r < height * channels; r++) {
        if (big) { counts.push(dv.getUint32(p)); p += 4; }
        else { counts.push(dv.getUint16(p)); p += 2; }
      }
      var off = p;
      for (var cc = 0; cc < channels; cc++) {
        for (var row = 0; row < height; row++) {
          var n = counts[cc * height + row];
          if (cc < ch) packbits(u8, off, data, cc * plane + row * width, width);
          off += n;
        }
      }
    } else {
      throw new Error('PSD 数据压缩方式不支持（' + comp + '）');
    }

    var cv = document.createElement('canvas');
    cv.width = width; cv.height = height;
    var ctx = cv.getContext('2d');
    var img = ctx.createImageData(width, height);
    var hasA = channels >= 4;
    for (var px = 0; px < plane; px++) {
      img.data[px * 4] = data[px];
      img.data[px * 4 + 1] = data[plane + px];
      img.data[px * 4 + 2] = data[plane * 2 + px];
      img.data[px * 4 + 3] = hasA ? data[plane * 3 + px] : 255;
    }
    ctx.putImageData(img, 0, 0);
    return new Promise(function (resolve, reject) {
      cv.toBlob(function (b) { b ? resolve({ blob: b, w: width, h: height }) : reject(new Error('PSD 转图片失败')); }, 'image/png');
    });
  }

  /* ---------------- 图片解码（多格式 + PSD） ---------------- */
  function readAsBlob(file) {
    return new Promise(function (resolve, reject) {
      var name = String(file.name || '').toLowerCase();
      if (/\.psd$/.test(name)) {
        var fr = new FileReader();
        fr.onload = function () {
          try { resolve(psdComposite(fr.result)); }
          catch (e) { reject(new Error('PSD 读取失败：' + (e.message || e) + '。请在 PS 里「另存为 PNG」再上传。')); }
        };
        fr.onerror = function () { reject(new Error('文件读取失败')); };
        fr.readAsArrayBuffer(file);
        return;
      }
      if (!/^image\//.test(file.type) && !/\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(name)) {
        reject(new Error('不支持的格式：' + (file.name || '')));
        return;
      }
      var fr2 = new FileReader();
      fr2.onload = function () {
        var img = new Image();
        img.onload = function () {
          resolve(new Promise(function (res) {
            var cv = document.createElement('canvas');
            cv.width = img.naturalWidth; cv.height = img.naturalHeight;
            cv.getContext('2d').drawImage(img, 0, 0);
            cv.toBlob(function (b) { res({ blob: b, w: img.naturalWidth, h: img.naturalHeight }); }, 'image/png');
          }));
        };
        img.onerror = function () { reject(new Error('图片解析失败')); };
        img.src = fr2.result;
      };
      fr2.onerror = function () { reject(new Error('文件读取失败')); };
      fr2.readAsDataURL(file);
    });
  }

  /* ---------------- 默认设计稿 ---------------- */
  function defaultTab(w, h) {
    return { w: w, h: h, bg: null, layers: [] };
  }
  function defaultDoc() {
    var promo = defaultTab(1000, 1000);
    promo.layers = [
      { id: uid(), x: 60, y: 520, w: 520, size: 64, color: '#ffffff', bold: true, align: 'left', text: '{name}', hidden: false },
      { id: uid(), x: 60, y: 620, w: 520, size: 34, color: '#ffd400', bold: false, align: 'left', text: 'CPU {cpu} ｜ 显卡 {gpu}', hidden: false }
    ];
    var detail = defaultTab(1000, 1000);
    detail.layers = [
      { id: uid(), x: 60, y: 60, w: 880, size: 48, color: '#ffffff', bold: true, align: 'left', text: '{name}', hidden: false },
      { id: uid(), x: 60, y: 140, w: 880, size: 26, color: '#cccccc', bold: false, align: 'left', text: 'CPU：{cpu}', hidden: false },
      { id: uid(), x: 60, y: 190, w: 880, size: 26, color: '#cccccc', bold: false, align: 'left', text: '主板：{mb}', hidden: false },
      { id: uid(), x: 60, y: 240, w: 880, size: 26, color: '#cccccc', bold: false, align: 'left', text: '显卡：{gpu}', hidden: false },
      { id: uid(), x: 60, y: 290, w: 880, size: 26, color: '#cccccc', bold: false, align: 'left', text: '内存：{ram}　硬盘：{ssd}', hidden: false },
      { id: uid(), x: 60, y: 340, w: 880, size: 26, color: '#cccccc', bold: false, align: 'left', text: '电源：{psu}　散热：{cooler}　机箱：{case}', hidden: false },
      { id: uid(), x: 60, y: 430, w: 880, size: 44, color: '#ffd400', bold: true, align: 'right', text: '¥{price}' }
    ];
    return { ver: 1, promo: promo, detail: detail };
  }

  function loadDoc() {
    try {
      var raw = localStorage.getItem(DOC_KEY);
      if (!raw) return defaultDoc();
      var d = JSON.parse(raw);
      if (!d || !d.promo || !d.detail) return defaultDoc();
      return d;
    } catch (e) { return defaultDoc(); }
  }
  /* 设计稿一改，列表里的缩略图要跟着变：用 window 事件广播 */
  var EVT = 'diy-poster-changed';
  function broadcast() { try { window.dispatchEvent(new CustomEvent(EVT)); } catch (e) {} }

  /* ---------------- 图片缓存（底图 Blob → objectURL） ---------------- */
  var imgCache = {};

  var PosterStudio = {
    name: 'poster-studio',
    props: {
      preset: { type: Object, default: null },
      mode: { type: String, default: 'edit' },     // edit | thumb
      scale: { type: Number, default: 1 },
      miniW: { type: Number, default: 198 }
    },
    emits: ['close'],
    data() {
      var doc = loadDoc();
      return {
        doc: doc,
        tab: 'promo',
        sel: null,
        bgUrl: '',
        zoom: 1,
        saving: false,
        VARS: presetVars(this.preset),
        FONT_PRESETS: [12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64, 72, 88, 104],
        FMT_HINT: '支持 PNG / JPG / WebP / GIF / BMP / PSD（PSD 取合成图，8 位 RGB）'
      };
    },
    computed: {
      cur() { return this.doc[this.tab] || defaultTab(1000, 1000); },
      layers() { return this.cur.layers || []; },
      vars() { return presetVars(this.preset); },
      selLayer() { return this.layers.find(function (l) { return l.id === this.sel; }, this) || null; },
      /* 缩略图按固定宽度 198px 等比缩放；编辑态用自适应 zoom */
      k() { return this.mode === 'thumb' ? (this.miniW / this.cur.w) : this.zoom; },
      canvasStyle() {
        return {
          width: this.cur.w + 'px', height: this.cur.h + 'px',
          transform: 'scale(' + this.k + ')',
          transformOrigin: 'top left',
          background: '#14171c'
        };
      },
      wrapStyle() {
        return { width: (this.cur.w * this.k) + 'px', height: (this.cur.h * this.k) + 'px' };
      }
    },
    watch: {
      preset() { this.VARS = presetVars(this.preset); },
      tab() { this.loadBg(); }
    },
    mounted() {
      this.loadBg();
      if (this.mode === 'edit') this.fit();
      window.addEventListener('resize', this.fit);
      // 编辑态保存后，缩略图实例跟着刷新
      this._onDoc = () => {
        if (this.mode !== 'thumb') return;
        this.doc = loadDoc();
        this.loadBg();
      };
      window.addEventListener(EVT, this._onDoc);
    },
    beforeUnmount() {
      window.removeEventListener('resize', this.fit);
      if (this._onDoc) window.removeEventListener(EVT, this._onDoc);
    },

    methods: {
      /* ---- 缩放：编辑态按容器宽度自适应 ---- */
      fit() {
        if (this.mode !== 'edit' || !this.$refs.stage) return;
        var avail = this.$refs.stage.clientWidth - 24;
        var k = Math.min(1, avail / this.cur.w);
        this.zoom = Math.max(0.15, k);
      },
      /* ---- 底图 ---- */
      async loadBg() {
        var id = this.cur.bg;
        if (!id) { this.bgUrl = ''; return; }
        if (imgCache[id]) { this.bgUrl = imgCache[id]; return; }
        try {
          var recs = await global.diyBaseDB.getImagesByIds([id]);
          if (recs && recs[0] && recs[0].blob) {
            imgCache[id] = URL.createObjectURL(recs[0].blob);
            this.bgUrl = imgCache[id];
          }
        } catch (e) { console.warn('[海报] 底图读取失败', e); }
      },
      async onPickBg(e) {
        var f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        if (!global.diyBaseDB) { this.toast('基础库未就绪，无法保存底图', 'warning'); return; }
        try {
          this.saving = true;
          var shot = await readAsBlob(f);
          var rec = await global.diyBaseDB.putImage({ blob: shot.blob, w: shot.w, h: shot.h });
          imgCache[rec.id] = URL.createObjectURL(shot.blob);
          // 换了底图：画布尺寸跟着底图走（不缩放、不变形）
          this.cur.w = shot.w;
          this.cur.h = shot.h;
          this.cur.bg = rec.id;
          this.bgUrl = imgCache[rec.id];
          this.save();
          this.fit();
          this.toast('底图已更新：' + shot.w + ' × ' + shot.h);
        } catch (err) {
          this.toast(String(err && err.message || err), 'error');
        } finally {
          this.saving = false;
        }
      },
      clearBg() { this.cur.bg = null; this.bgUrl = ''; this.save(); },

      /* ---- 图层 ---- */
      addLayer() {
        var L = { id: uid(), x: Math.round(this.cur.w * 0.08), y: Math.round(this.cur.h * 0.08), w: Math.round(this.cur.w * 0.5), size: 40, color: '#ffffff', bold: false, align: 'left', text: '新文字', hidden: false };
        this.cur.layers.push(L);
        this.sel = L.id;
        this.save();
      },
      removeLayer(L) {
        var i = this.cur.layers.indexOf(L);
        if (i >= 0) this.cur.layers.splice(i, 1);
        if (this.sel === L.id) this.sel = null;
        this.save();
      },
      moveLayer(L, dir) {
        var arr = this.cur.layers, i = arr.indexOf(L), j = i + dir;
        if (i < 0 || j < 0 || j >= arr.length) return;
        arr.splice(j, 0, arr.splice(i, 1)[0]);
        this.save();
      },
      layerStyle(L) {
        return {
          left: L.x + 'px', top: L.y + 'px', width: L.w + 'px',
          fontSize: L.size + 'px', color: L.color,
          fontWeight: L.bold ? '800' : '400',
          textAlign: L.align,
          lineHeight: 1.28,
          opacity: L.hidden ? 0 : 1
        };
      },
      layerText(L) { return fillText(L.text, this.vars); },

      /* ---- 拖动 ---- */
      onLayerDown(L, ev) {
        if (this.mode !== 'edit') return;
        this.sel = L.id;
        var k = this.k;
        var sx = ev.clientX, sy = ev.clientY, ox = L.x, oy = L.y;
        var moved = false;
        var move = (e2) => {
          moved = true;
          L.x = Math.round(ox + (e2.clientX - sx) / k);
          L.y = Math.round(oy + (e2.clientY - sy) / k);
        };
        var up = () => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          if (moved) this.save();
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        ev.preventDefault();
      },
      onCanvasDown() { if (this.mode === 'edit') this.sel = null; },

      /* ---- 保存 ---- */
      save() {
        clearTimeout(this._t);
        this._t = setTimeout(() => {
          try { localStorage.setItem(DOC_KEY, JSON.stringify(this.doc)); } catch (e) { console.warn('[海报] 保存失败', e); }
          broadcast();
        }, 260);
      },
      resetDoc() {
        if (!confirm('恢复成默认画布？当前设计会丢（底图也会一起清掉）。')) return;
        this.doc = defaultDoc();
        this.bgUrl = '';
        this.sel = null;
        this.save();
        this.fit();
      },

      /* ---- 导出 ---- */
      async exportPng() {
        if (!global.html2canvas) { this.toast('缺少截图组件', 'warning'); return; }
        var el = this.$refs.canvas;
        if (!el) return;
        var clone = el.cloneNode(true);
        clone.style.transform = 'none';
        clone.style.position = 'fixed';
        clone.style.left = '-30000px';
        clone.style.top = '0';
        clone.style.display = 'block';
        document.body.appendChild(clone);
        await new Promise(r => setTimeout(r, 160));
        try {
          var scale = Math.max(1, 2000 / this.cur.w);
          var cv = await global.html2canvas(clone, { scale: scale, backgroundColor: null, useCORS: true, logging: false });
          var name = ((this.preset && this.preset.name) || '整机预设') + (this.tab === 'promo' ? '_宣传主图' : '_配置明细') + '.png';
          var a = document.createElement('a');
          a.download = name.replace(/[\\/:*?"<>|\s]+/g, '_');
          a.href = cv.toDataURL('image/png');
          document.body.appendChild(a); a.click(); a.remove();
          this.toast('已导出 ' + cv.width + ' × ' + cv.height);
        } catch (e) {
          this.toast('导出失败：' + (e && e.message || e), 'error');
        } finally {
          clone.remove();
        }
      },
      toast(msg, type) {
        try {
          if (global.ElementPlus && ElementPlus.ElMessage) ElementPlus.ElMessage[type === 'warning' ? 'warning' : type === 'error' ? 'error' : 'success'](msg);
        } catch (e) {}
      }
    },

    template: `
      <div class="pst" :class="'pst-' + mode">
        <!-- ===== 编辑态顶栏 ===== -->
        <div class="pst-bar" v-if="mode === 'edit'">
          <div class="pst-bar-left">
            <el-button class="pst-back" @click="$emit('close')">← 返回预设列表</el-button>
            <div class="pst-tabs">
              <button type="button" :class="{ on: tab === 'promo' }" @click="tab = 'promo'">宣传主图</button>
              <button type="button" :class="{ on: tab === 'detail' }" @click="tab = 'detail'">配置明细</button>
            </div>
            <span class="pst-size">{{ cur.w }} × {{ cur.h }}</span>
          </div>
          <div class="pst-bar-right">
            <el-button @click="resetDoc">重置画布</el-button>
            <el-button type="primary" @click="exportPng">导出 PNG</el-button>
          </div>
        </div>

        <div class="pst-body">
          <!-- ===== 画布 ===== -->
          <div class="pst-stage" ref="stage">
            <div class="pst-wrap" :style="wrapStyle">
              <div class="pst-canvas" ref="canvas" :style="canvasStyle" @pointerdown="onCanvasDown">
                <img v-if="bgUrl" :src="bgUrl" class="pst-bg" alt="" />
                <div v-else class="pst-empty">
                  <div class="pst-empty-title">还没有底图</div>
                  <div class="pst-empty-tip">点右侧「上传底图」，画面比例按原图走<br>支持 PSD（取合成图）</div>
                </div>
                <div v-for="L in layers" :key="L.id"
                     class="pst-layer"
                     :class="{ sel: sel === L.id, ghost: L.hidden }"
                     :style="layerStyle(L)"
                     @pointerdown.stop="onLayerDown(L, $event)">{{ layerText(L) }}</div>
              </div>
            </div>
          </div>

          <!-- ===== 右侧面板（编辑态才有） ===== -->
          <div class="pst-panel" v-if="mode === 'edit'">
            <div class="pst-sec">
              <div class="pst-sec-title">底图</div>
              <div class="pst-bg-row">
                <el-button size="small" :loading="saving" @click="$refs.bgFile.click()">上传底图</el-button>
                <el-button v-if="bgUrl" size="small" plain @click="clearBg">清除</el-button>
                <input ref="bgFile" type="file" accept="image/*,.psd" style="display:none" @change="onPickBg" />
              </div>
              <div class="pst-hint">{{ FMT_HINT }}</div>
            </div>

            <div class="pst-sec">
              <div class="pst-sec-title">文字图层 <el-button size="small" type="primary" plain @click="addLayer">＋ 新增</el-button></div>
              <div class="pst-list">
                <div v-for="L in layers" :key="L.id" class="pst-item" :class="{ sel: sel === L.id }" @click="sel = L.id">
                  <span class="pst-item-dot" :style="{ background: L.color }"></span>
                  <span class="pst-item-text">{{ L.text || '（空）' }}</span>
                  <span class="pst-item-ops" @click.stop>
                    <button type="button" title="上移" @click="moveLayer(L, -1)">↑</button>
                    <button type="button" title="下移" @click="moveLayer(L, 1)">↓</button>
                    <button type="button" title="删除" @click="removeLayer(L)">✕</button>
                  </span>
                </div>
                <div v-if="!layers.length" class="pst-hint">还没有文字，点「＋ 新增」</div>
              </div>
            </div>

            <div class="pst-sec" v-if="selLayer">
              <div class="pst-sec-title">选中文字</div>
              <el-input v-model="selLayer.text" type="textarea" :rows="2" placeholder="输入文字，可用 {cpu} {gpu} {price} 等占位符" @input="save"></el-input>
              <div class="pst-hint">占位符：{name} {cpu} {mb} {ram} {ssd} {gpu} {psu} {cooler} {case} {fan} {price} {ramCap} {ssdCap} {date}</div>
              <div class="pst-row">
                <span class="pst-label">字号</span>
                <el-select v-model="selLayer.size" size="small" style="width:90px" @change="save">
                  <el-option v-for="n in FONT_PRESETS" :key="n" :label="n + ' px'" :value="n"></el-option>
                </el-select>
                <span class="pst-label">颜色</span>
                <el-color-picker v-model="selLayer.color" size="small" @change="save"></el-color-picker>
              </div>
              <div class="pst-row">
                <span class="pst-label">粗体</span>
                <el-switch v-model="selLayer.bold" @change="save"></el-switch>
                <span class="pst-label">对齐</span>
                <el-select v-model="selLayer.align" size="small" style="width:90px" @change="save">
                  <el-option label="左对齐" value="left"></el-option>
                  <el-option label="居中" value="center"></el-option>
                  <el-option label="右对齐" value="right"></el-option>
                </el-select>
              </div>
              <div class="pst-row">
                <span class="pst-label">宽度</span>
                <el-slider v-model="selLayer.w" :min="80" :max="cur.w" :step="10" style="flex:1" @change="save"></el-slider>
              </div>
              <div class="pst-row">
                <span class="pst-label">位置</span>
                <el-input-number v-model="selLayer.x" :controls="false" size="small" style="width:78px" @change="save"></el-input-number>
                <el-input-number v-model="selLayer.y" :controls="false" size="small" style="width:78px" @change="save"></el-input-number>
                <span class="pst-label" style="margin-left:6px">显示</span>
                <el-switch v-model="selLayer.hidden" :active-value="false" :inactive-value="true" @change="save"></el-switch>
              </div>
            </div>

            <div class="pst-hint pst-foot">拖动画面上的文字即可改位置；所有改动自动保存，所有预设共用这一套位置。</div>
          </div>
        </div>
      </div>
    `
  };

  global.PosterStudio = PosterStudio;
})(window);
