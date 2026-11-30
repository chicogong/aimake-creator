# 桌面工作区 · 三种题材

| 作品 | 形式 |
| --- | --- |
| [旧手机删照片，新机会少吗？](./photo-cleanup.deck.md) | 两页 iCloud 照片图卡，说明删除同步、设备云备份与原片副本的区别。 |
| [下午去故宫，先记住 15:30](./palace.deck.md) | 两页旅行提示，把大门、专馆、闭馆时刻分开，再按下午行程取舍。 |
| [12 月 24 日，抬头看一轮满月](./moon.deck.md) | 9:16 双幕短片，用 NASA 的月面资料图解释「大 14%」的比较口径。 |

[出处与照片说明](./sources/public-notes.md) · [iCloud 公众号富文本稿](./icloud-article.md)

这三份稿在同一个 macOS Aimake 工作区选稿、改标题、预览和导出。此次通过桌面进程启动的本地 Studio 接口操作。先按常规导出，发现 PNG 导出结果的直接下载链接指向图组目录；这次将回复中的链接改为首张图片。添加月面封面后，横图在竖屏被裁成细条；竖屏封面现在用上下布局展示整张照片。

复制作品和 `assets/` 到工作区的 `decks/`，把 `sources/` 放到工作区根目录，然后从桌面工作台打开三份稿。

## 用 AI 工具一起改稿

在仓库根目录准备一个独立试做工作区。保留 `decks/assets/` 和 `sources/` 的目录关系。

```sh
pnpm build
example=examples/chinese-public-stories/desktop-session
work=$(mktemp -d)
mkdir -p "$work/decks" "$work/exports"
cp "$example/"*.deck.md "$work/decks/"
cp -R "$example/assets" "$work/decks/"
cp -R "$example/sources" "$work/"
node dist/cli.js desktop "$work/decks/photo-cleanup.deck.md" --workspace "$work"
```

可以把下面一段交给 Codex、OpenCode 或 Claude Code。把〈工作区〉换成上一步实际生成的目录。

> 打开〈工作区〉/decks/photo-cleanup.deck.md。把第一幕标题改成「删旧手机照片前，先看 iCloud 开没开」。保留两条说明、第二幕和来源。输出改动摘要，然后生成 PNG，检查 JSON 返回的每个文件确实存在。

```sh
node dist/cli.js render "$work/decks/photo-cleanup.deck.md" -f png -o "$work/exports/icloud-cards" --json
```

编辑完成后在桌面端查看同一件作品，并在「已导出成品」里按文件名打开结果。本地 MCP 也提供 `aimake_render_deck`，可以让已配置的 AI 工具执行导出。公众号富文本交付、PowerPoint、视频和海报的例子见[不同渠道的制作样稿](../README.md#同一题材在不同地方怎么发)。

## Edit with an agent

Give the agent the copied workspace path and a specific deck, scene and change. Let it edit the Markdown source, retain evidence links and report the diff. The command above returns generated PNG paths as JSON. Open the same deck in Studio to check the headline, layout and exported files.
