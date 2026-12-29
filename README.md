# 七界梦谭 · PVE 资料站

非官方资料站，收录 30 讲系统图鉴、司契连招、进阶手册、伤害实测和离线资料。资料以测试期间公开信息为主，正式服规则以实际客户端为准。游戏截图及原始资料的权利归各自权利人所有，各篇附有来源。

这是纯静态网站。将 GitHub Pages 发布源设为站点所在分支的根目录 `/ (root)` 即可，无需安装依赖。请保留 `.nojekyll`。站内使用相对路径，支持仓库子路径。

在本地用 `python3 -m http.server 3000` 启动后，访问 `http://localhost:3000/`。主要入口包括 `index.html`、`siqi/`、`guide/`、`damage/` 和 `downloads/`。更新图鉴请编辑 `system-data.js`，并将相应截图放入 `atlas/`。
