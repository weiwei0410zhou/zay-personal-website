---
title: 使用本地 Markdown 同步更新个人网站的指南
slug: local-markdown-sync-guide
summary: 演示如何在本地 data/markdown/ 目录写作并通过一条命令同步到网站。
category: 工作流
tags:
  - Markdown
  - 效率工具
pinned: false
published: true
---

## 本地写作，一键同步

你可以在 `data/markdown/` 文件夹中用任何你喜欢的编辑器（Obsidian、VS Code、Typora）撰写 `.md` 文件。

写完后只需在项目根目录运行：

```bash
npm run sync:md
```

脚本会自动解析 YAML Frontmatter，根据 `slug` 执行增量更新或新增发布，零重复、秒级生效！
