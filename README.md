# DIY电脑配机工具

面向直播装机、门店配单和个人 DIY 装机的离线配机单工具：配单界面 + Electron 桌面外壳，纯离线运行，数据保存在程序目录旁的 `data` 文件夹里，不写系统盘。

## 功能

- 9 大硬件分类 + 4 个自定义行，型号联想、数量/价格编辑、小计/合计、杂项费用（多种计费方式 + 抹零）
- 直播友好的「区域剥离」：配单表可弹出独立窗口并与主界面实时同步
- 高自由度的呈现定制：卡片文本可单独染色、调字号
- 基于本地数据的三维兼容性校验与型号详情
- 备份 / 恢复（`.diybak`）

## 目录结构

```
main.js         Electron 主进程入口
preload.js      预加载脚本
package.json    项目描述与打包脚本
www/            配单界面：页面、样式、脚本与本地数据
  data/         内置型号库 / 知识库数据
  lib/          本地依赖（Vue 3、Element Plus 等）
  templates/    操作说明与导入模板
```

## 开发与打包

```bash
npm install     # 安装依赖（electron、electron-builder）
npm start       # 开发调试（electron .）
npm run pack    # 打包 Windows 绿色版目录（输出到 release/）
```

## 下载

打包好的 Windows 绿色版（免安装 zip）请到 [Releases](../../releases/latest) 页面下载。

## 版本

当前版本：v2.2.1
