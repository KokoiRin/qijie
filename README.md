# 七界梦谭 · 资料站

[全部功能](https://kokoirin.github.io/qijie/) · [公测日程](https://kokoirin.github.io/qijie/#launch) · [世界地图](https://kokoirin.github.io/qijie/#world) · [故事剧情](https://kokoirin.github.io/qijie/#story) · [人物关系](https://kokoirin.github.io/qijie/#people) · [化形图鉴](https://kokoirin.github.io/qijie/#forms)

非官方游戏资料站。首页按 7 类索引 44 项功能，可按入口、材料、玩法、按键、地名或化形查找。图文来自游戏官方介绍、测试攻略与实机截图，具体出处在各页底部。素材归相应权利人所有。

## 资料范围

- 三测地图记录通冥河谷、叱罗诡市和诡相重垣共 22 处地名与标记。境界文字对应区域精怪，坐标表示截图内标注位置。另有[七幅风景](https://kokoirin.github.io/qijie/#places)。
- [剧情全剧透](https://kokoirin.github.io/qijie/#story)串起主角身世、诡市往事、[主线前三章](https://kokoirin.github.io/qijie/#story-main)和[李贺与日神](https://kokoirin.github.io/qijie/#story-film)。人物小传可放大阅读。早期试玩、三测主线前瞻和公测影片分开标明，未公开的结局留空。
- 图鉴按公开名称和相同头像核对，含 35 条跨版本记录。[数值表](https://kokoirin.github.io/qijie/#values)列出 13 条截图样例。[出没与获取](https://kokoirin.github.io/qijie/#hunt)列出 8 条线索。不同分类有重叠。三测演示画面显示已解锁 62/75，公测总数有待核实。
- 可下载 [化形表](data/forms.csv) 与 [地图标记表](data/maps.csv)，编码为 UTF-8，含来源和配图链接。

## 维护

1. `system-data.js` 的 `lessons` 保存功能入口、要点、截图和来源。保留现有 id 以兼容分享链接。版本变化记入 change，来源表为 refs，主界面和菜单热点为 hud 和 menus。
2. `field-data.js` 中的 `creatures` 记录化形。没有证据的属性留空。match 表示定位经头像比对，icon 是 `field/portraits.webp` 中从 0 开始、每行 6 个的缩略图下标。技能与数值记入 records，并标明版本、等级、图源。地图在 maps，风景在 scenes，人物在 ties 与 people。
3. 新增证据时在 refs 登记出处，在 photos 中登记图名和来源。压缩图放在 `field/`。长图在 longPhotos 登记，并提供后缀为 -full 的大图。修改数据后用 `node scripts/check-field.mjs --write` 重新生成 CSV，再用 `node scripts/check-field.mjs` 核对数据、图片、引用与下载表。
4. `atlas.js` 负责目录、搜索、路由和大图，`field.js` 负责专题视图和互动。样式见同名 CSS。公测日程与公告链接在 `index.html`。更新页面资源时同步修改引用的版本号。
5. `siqi/`、`guide/`、`damage/`、`downloads/` 保留旧链接供查阅。

## 运行

在仓库根目录执行 `python3 -m http.server 3000 --bind 127.0.0.1` 后打开 http://127.0.0.1:3000/ 。纯静态站点，GitHub Pages 从 gh-pages 分支根目录发布，保留 .nojekyll 和相对路径。

## 返回时恢复阅读位置

每次访问都在 `history.state.qijie` 中保存独立编号和目录、图鉴的来源编号。切换页面时，`atlas.js` 用离开页面的编号把位置和当前选择写入标签页的 `sessionStorage`。浏览器禁止存储时就用内存，刷新后不保留。新开链接从头读，后退和前进先恢复筛选、配图与展开状态，再滚动到原位。地图编号、人物节点等局部切换保留原有定位行为。

运行 `python3 scripts/check-navigation.py` 可在本地检查手机和桌面宽度下的跳转、刷新、筛选与图片加载。测试需要 Python 的 Playwright 包及 Chromium，也可通过 `BROWSER=firefox` 或 `BROWSER=webkit` 切换已安装的 Playwright 浏览器。网站运行本身不需要这些依赖。
