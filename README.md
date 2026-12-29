# 七界梦谭 · 全部功能指引

[在线指引](https://kokoirin.github.io/qijie/) · [公测日程](https://kokoirin.github.io/qijie/#launch)

非官方游戏资料站。首页按 7 类索引 44 项功能，支持按入口、材料、玩法和电脑按键查找。玩法图文取自「天上谣」三测官方指南。后续测试改动和公测公告单独标注日期。游戏截图和公告原图归各自权利人所有。

## 维护

- `system-data.js` 中的 `lessons` 保存功能入口、要点、截图和来源。保留现有 id 以兼容分享链接。新规则须有可核验的来源，版本变化记录在 change。来源表为 refs，主界面和菜单热点为 hud 和 menus。
- `atlas/` 放原图，`atlas.js` 负责搜索、分类与看图，`atlas.css` 负责排版。公测日程与原公告链接在 `index.html`。发布资源更新时同步修改页面引用的版本号。
- `siqi/`、`guide/`、`damage/`、`downloads/` 保留旧链接供查阅，未并入当前功能指引。

## 运行

在仓库根目录执行 `python3 -m http.server 3000 --bind 127.0.0.1` 后打开 http://127.0.0.1:3000/ 。纯静态站点，GitHub Pages 从 gh-pages 分支根目录发布，保留 .nojekyll 和相对路径。
