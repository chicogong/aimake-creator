# 首次体验修复与 GitHub 事项核对

2026-11-30 盘点了 82 条 Issue（49 条开放、33 条关闭）、19 个 PR（11 个开放、8 个已合入）及全部 8 条 Discussion。以下关联首用流程，[原始实测和复现步骤](./2026-11-30-first-use.md)保留当时公开版本的结果。

## 本轮修复与现有事项

| 场景 | 核对结果与修复方向 |
| --- | --- |
| 官网首屏 | 首屏展示 Bonsai 2.5 27B 的实际导出封面与评测页，样例入口打开同一份可编辑稿。作品区只展示三份科技样稿。保留品牌推广素材另作分发复用。[首用引导 #34](https://github.com/chicogong/aimake-creator/issues/34) · [四步主线 #74](https://github.com/chicogong/aimake-creator/issues/74) · [视觉规范 PR #92](https://github.com/chicogong/aimake-creator/pull/92) |
| 网页工坊 | #49 关闭后公开站点再次出现同款落到默认稿的情况。公开工坊同时存在稿件刷新丢失、窄屏布局和图卡下载问题。这轮围绕载入、编辑、预览和实际文件交付复测。[#49](https://github.com/chicogong/aimake-creator/issues/49) · [#66](https://github.com/chicogong/aimake-creator/issues/66) · [#75](https://github.com/chicogong/aimake-creator/issues/75) · [#88](https://github.com/chicogong/aimake-creator/issues/88) · [#90](https://github.com/chicogong/aimake-creator/issues/90) |
| macOS 安装包 | #36 已描述公开 v2.0.0 缺少启动依赖。#53 跟踪启动后的导出依赖。PR #109 已纳入新版打包改动，PR #108 独立更新 CI 运行器并完成一次云端演练。仍需从新的公开安装件重新验收启动和导出。[#36](https://github.com/chicogong/aimake-creator/issues/36) · [#53](https://github.com/chicogong/aimake-creator/issues/53) · [PR #108](https://github.com/chicogong/aimake-creator/pull/108) · [PR #109](https://github.com/chicogong/aimake-creator/pull/109) |
| 桌面工作台 | 以 PR #109 的设置、标签、资料阅读与交付为基线。继续检查未保存草稿的恢复和旧版本隔离。AI 目标是先审阅再应用，保留无关源码和来源，还原能恢复原始文件。[#29](https://github.com/chicogong/aimake-creator/issues/29) · [#41](https://github.com/chicogong/aimake-creator/issues/41) · [#54](https://github.com/chicogong/aimake-creator/issues/54) · [#62](https://github.com/chicogong/aimake-creator/issues/62) · [#97](https://github.com/chicogong/aimake-creator/issues/97) · [#98](https://github.com/chicogong/aimake-creator/issues/98) |

## 三个入口共用什么

| 入口 | 当前定位 | 怎样接续 |
| --- | --- | --- |
| 在线工坊 | 免安装试做。编辑、预览、来源和交付用统一的轻量界面。草稿保存在当前浏览器，可下载当前页 PNG 或 Markdown。 | 下载 .deck.md 原稿可带往本地。Bonsai 样稿的封面随原稿内嵌，继续编辑时也能离线打开。 |
| 本地浏览器工作台 | 127.0.0.1 连接本机 Studio 服务。用本地工作区保存草稿和成品，可以导入素材、调用已配置的 AI、交付更多格式。 | 在本机 Studio 打开同一份 .deck.md。科技样稿打开后复制到当前工作区。 |
| macOS 桌面端 | 原生窗口承载同一个 Studio 服务和页面。原生壳负责启动、本机文件入口、窗口和菜单。 | 桌面端和本地浏览器可打开同一工作区，从相同的作品、素材和交付文件接续。 |

官网作品区、在线工坊和本地 Studio 复用同一份科技样稿目录。Bonsai 27B 用发布方数据说明权重尺寸和评测条件。AI 改稿样稿展示提案、确认、写入与还原。2× 导出样稿用两组真实尺寸解释图卡清晰度。在线工坊保留纯浏览器预览和导出，本地浏览器与桌面端共用 Studio 渲染和交付。新增样稿应同时检查标题、画幅、来源、封面与实际成品，在三个入口逐一验证。

## 修复后复测

- 网页从首页打开 Bonsai 样稿，在 390 像素宽视口验证修改、刷新恢复和指定页下载。实际收到 2160 × 2880 的 PNG 及内含封面图的 Markdown 原稿。
- 本地浏览器从「科技样稿」载入三份可编辑稿。原生 App 用网页下载的同一份 Bonsai 原稿启动工作台。用包内渲染器从该原稿实际导出四张 2160 × 2880 图卡。
- AI 改稿用模拟模型响应验证提案、确认写入和逐字还原。OpenCode 切换两个免费模型后均遇到用量限制，真实模型的确认流程留待额度恢复后复测。
- 完整验证通过 203 项单元和集成测试、17 项端到端测试。分别挂载 DMG、解压 ZIP，验证包内运行时、签名以及实际渲染。公开站点和公开下载仍使用原发布版本。

## 开放 PR 核对

| PR | 当前内容及与本轮的关系 |
| --- | --- |
| [#109](https://github.com/chicogong/aimake-creator/pull/109) | 桌面资料阅读、交付导航、设置、工作区标签和 Dev 构建。本轮在其提交 93322a562938 上验证后续修复。 |
| [#108](https://github.com/chicogong/aimake-creator/pull/108) | 切换到 macOS 15 runner，已产出云端演练包。正式 Release 仍由标签触发。 |
| [#107](https://github.com/chicogong/aimake-creator/pull/107) | 修复 #72 导出就绪状态，复用实际的浏览器启动探测。 |
| [#106](https://github.com/chicogong/aimake-creator/pull/106) | 模板和命令面板搜索无结果时提供清晰反馈。 |
| [#105](https://github.com/chicogong/aimake-creator/pull/105) | macOS Retina 菜单栏图标。 |
| [#104](https://github.com/chicogong/aimake-creator/pull/104) | 移动 IM、订阅和分平台交付的连接器提案。实际账号和平台回执另行试点。 |
| [#102](https://github.com/chicogong/aimake-creator/pull/102) · [#101](https://github.com/chicogong/aimake-creator/pull/101) · [#100](https://github.com/chicogong/aimake-creator/pull/100) | 中文题材与版式、共享证据的多平台样例、科技新闻插图。精选区采用可核对原稿和出处的科技样稿。 |
| [#99](https://github.com/chicogong/aimake-creator/pull/99) | Google AI Studio 导出大范围改动，覆盖本站和桌面入口。CI 在依赖准备阶段报缺少 pnpm-lock.yaml。改动涉及多个子系统，需按独立改动重新校验。 |
| [#91](https://github.com/chicogong/aimake-creator/pull/91) | 桌面和 Playground 的竖屏创作记录，为 #88、#90 提供证据。 |

## Discussion 核对

- 首用和已有复测以 #47 为主，优先验收一条工作流从可编辑稿走到平台所需的实际文件。#63 补充稳定版门槛、目标创作者和试点范围。[#47](https://github.com/chicogong/aimake-creator/discussions/47) · [#63](https://github.com/chicogong/aimake-creator/discussions/63)
- 定时采集、来源追溯与账号草稿回执由 #58 跟踪，#57 为已有端到端事项整理参考实现，#7 提供灵感雷达提案。此次着重本地编辑和文件交付。[#58](https://github.com/chicogong/aimake-creator/discussions/58) · [#57](https://github.com/chicogong/aimake-creator/discussions/57) · [#7](https://github.com/chicogong/aimake-creator/discussions/7)
- #6 和 #8 说明 2.0 产品定位及模板示例，#46 是公开协作入口。[#6](https://github.com/chicogong/aimake-creator/discussions/6) · [#8](https://github.com/chicogong/aimake-creator/discussions/8) · [#46](https://github.com/chicogong/aimake-creator/discussions/46)

## Genie 4 图文作品补测

原样稿的内页复用了指标框和列表，较长的模型卡网址挤占页脚。网页工坊还会略过标题与列表以外的普通正文。新版[《让雨停下来》](../../examples/news-genie-4/xiaohongshu.deck.md)保留海岸概念图，用可编辑文字排出发布消息、规格和读者实验，页脚显示可点击的来源名称。

在网页工坊打开 Genie 4 样稿，从第二页的「交付」下载 HTML。断网后在 390 像素宽的窗口打开，四页全部可读，两处配图来自文件内嵌数据，普通正文、引文和三个来源均保留。与本地 Studio 的 HTML 逐页核对，标题位置差小于 3 像素。另从网页工坊分别下载了四张 2160 × 2880 PNG，并从 macOS 候选包的渲染器导出整份离线 HTML。
