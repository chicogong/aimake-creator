# 九条中文社交稿

从手机教程到体育、科普、假期出行和开源好物。每条是可以单独发的一页，内容按截止 2026 年 11 月 30 日查到的公开资料整理。

| 内容 | 可编辑稿 |
| --- | --- |
| 手机教程 | [手里有三张纸，要交一个 PDF](./scan.deck.md) |
| 生活科普 | [看双子座流星雨，眼睛往哪儿看？](./geminids.deck.md) |
| 新闻快讯 | [印度棋手包揽 U20 世青赛两组冠军](./chess.deck.md) |
| 年度大新闻 | [西班牙在第 106 分钟拿下世界杯](./world-cup.deck.md) |
| 一分钟简报 | [两条更新，一件可以记进日历的事](./brief.deck.md) |
| 假期出行 | [元旦和春节车票开售日历](./train-tickets.deck.md) |
| 免费素材 | [做作业要找配图，先看这座免费图库](./free-images.deck.md) |
| 开源好物 | [手机照片怎么传到 Windows？](./localsend.deck.md) |
| 跨圈围观 | [世界杯决赛中场，为什么有人在刷 BTS？](./halftime.deck.md) |

[逐条出处与说明](./sources/notes.md)。购票日历按常规预售规则推算。体育大新闻和演出为 7 月赛后回顾，国际象棋卡为 11 月 28 日公布的赛果。

## 单独做的两张发布首图

[观星海报和购票日历](./art-direction/README.md)分别用真实观测影像和铁路时刻牌组织内容。

## 桌面连续创作

[iCloud 照片、故宫淡季和满月短片](./desktop-session/README.md)记录了同一桌面工作区切换作品、改稿、插图与出片的结果。

## 打开与导出

在仓库根目录执行。复制所有稿件及来源卡，Studio 可在同一工作区切换九个选题。

```sh
pnpm build
workspace=$(mktemp -d)
mkdir -p "$workspace/decks"
cp examples/chinese-public-stories/*.deck.md "$workspace/decks/"
cp -R examples/chinese-public-stories/sources "$workspace/"
node dist/cli.js desktop "$workspace/decks/scan.deck.md" --workspace "$workspace"
node dist/cli.js render "$workspace/decks/scan.deck.md" -f png -o "$workspace/exports/scan"
```

同样的命令可换成表里的其他稿件。新闻换题时，先更新事件日期与出处，再改标题和正文。

## 同一题材在不同地方怎么发

![左侧为小红书轮播首图，中间为微信图片消息单图，右侧为流星雨海报。](./platform-preview.jpg)

| 场景 | 示例 | 导出与阅读方式 |
| --- | --- | --- |
| 小红书 | [三页扫描教程](./formats/xiaohongshu-scan.deck.md) | 3:4 PNG 轮播。首图展示结果，后两张留给步骤和检查。 |
| 微信图片消息（小绿书） | [单图小抄](./formats/wechat-scan.deck.md) · [配文](./formats/wechat-scan.md) | 3:4 单图和能独立读懂的短说明，便于从聊天窗口转给家人。 |
| 公众号文章 | [同题短文](./formats/wechat-scan.md) | 保留段落和原始链接，交付富文本 HTML。 |
| 抖音、视频号、Shorts | [扫描竖屏分镜](./formats/vertical-scan.deck.md) | 9:16 静音 MP4，可在移动剪辑工具再加实录和口播。 |
| 教学 | [流星雨小测](./formats/classroom-geminids.deck.md) | 16:9 PPTX，先投问题再翻到解释页。 |
| 海报 | [观测提醒](./formats/poster-geminids.deck.md) | 4:5 单张 PNG，日期和地点选择可独立阅读。 |

将 `formats/` 下的稿件也复制到工作区 `decks/`。PNG、PPTX 和 MP4 都通过 `aimake render` 导出；文章用 `aimake publish` 输出公众号富文本。图片消息示例交付图片和配文，可在公众号后台手动组装。样稿设置 `contentAlign: top` 后，Studio 和 CLI 的 HTML 渲染从上方开始布局。

[小红书电商学习中心的图文与封面建议](https://school.xiaohongshu.com/lesson/normal/af0fe7e97bb0433fac9da5d1df52b07f) · [微信图片消息的公开体验记录](https://www.thepaper.cn/newsDetail_forward_22017642) · [YouTube Shorts 格式说明](https://support.google.com/youtube/answer/15424877?hl=en)
