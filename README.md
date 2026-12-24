# 周伟伟 (Weiwei Zhou) · 大连理工大学个人学术主页

- **官方主网址（GitHub Pages）**：https://weiwei0410zhou.github.io/
- **实时云端后台（Netlify + Turso）**：https://zay-personal-website.netlify.app/admin
- **作者**：周伟伟（Weiwei Zhou）· 大连理工大学（DUT）医学部生物医学工程硕士
- **Google Scholar**：https://scholar.google.com/citations?user=WcGbeMIAAAAJ
- **ORCID**：https://orcid.org/0009-0003-9704-6514
- **研究方向**：计算病理学（Computational Pathology）、医学图像分析、虚拟染色（Virtual Staining）、肿瘤出芽检测、生成式 AI

---

## Project008_Personal-Website 工程说明

- **创建日期**：2026-12-06
- **状态**：已完成（本地可立即运行，支持 5 分钟免费部署公网）
- **目标**：构建一套集个人主页、科研与作品、项目集、文章笔记、实时动态流、书影音/照片墙于一体的个人全栈网站；采用苹果磨砂玻璃美学与双端自适应布局，支持网页后台实时更新与本地 Markdown 双向同步，本地 SQLite 零配置运行并支持一键免费部署到公网。
- **交付物**：
  - 完整可运行的 Next.js + LibSQL/SQLite 全栈个人网站应用（前台 6 大板块 + 管理后台）
  - 本地 Markdown 批量导入/导出 ZIP 及命令行同步脚本（`npm run sync:md`）
  - 自动化端到端测试与 Edge CDP 桌面/移动端实拍视觉验收报告
  - 公网一键部署上线指南（`docs/部署上线指南.md`）
- **技术栈 / 工具**：Next.js (App Router) / TypeScript / Tailwind CSS / @libsql/client / Drizzle ORM / react-markdown + KaTeX + highlight.js / jose + bcryptjs / JSZip
- **运行 / 使用方式**：
  ```bash
  cd D:\Antigravity_workspace\project\Project008_Personal-Website
  npm install
  npm run dev
  ```
  浏览器打开 `http://localhost:3000` 访问前台，打开 `http://localhost:3000/admin` 登录后台实时更新内容。
- **外部依赖与项目外写入说明**：无项目外写入，所有代码、依赖、本地数据库、上传图片与备份均存放在本项目目录内。
