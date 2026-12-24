import type { CollectionType, SocialLink, TimelineEntry } from "./types";

// 周伟伟真实中英文学术与个人档案数据（隐私保护：默认不公开手机号，可按需在后台修改）

export const REAL_PROFILE_SETTINGS = {
  siteTitle: "周伟伟 · 个人学术与数字花园",
  ownerName: "周伟伟",
  ownerNameEn: "Weiwei Zhou",
  ownerRole: "大连理工大学 生物医学工程硕士 · 计算病理与生成式 AI 研究者",
  ownerRoleEn:
    "M.S. in Biomedical Engineering @ Dalian University of Technology · Computational Pathology & Generative AI",
  tagline: "聚焦计算病理学、医学图像分析与生成式人工智能（虚拟染色 & 肿瘤出芽检测）",
  statusText: "2026 大连理工大学优秀硕士学位论文 · 持续探索计算病理与生成式 AI",
  statusEmoji: "🔬",
  bio: "你好，我是周伟伟，大连理工大学（985/211）医学部生物医学工程硕士（2023.09–2026.06，2026 年度校优秀硕士学位论文），本科毕业于江西师范大学数学与应用数学专业。主要研究方向为计算病理、医学图像分析与生成式人工智能（弱配对 H&E-to-IHC 虚拟染色、频域解耦 GAN 与扩散协同建模、结直肠癌肿瘤出芽检测）。以第一作者在 Information Fusion (IF=17.4)、BSPC、IEEE BIBM 等期刊会议发表论文 3 篇，合作发表 MICCAI、npj Digital Medicine (IF=18.0) 等高水平论文 2 篇，并公开国家发明专利 1 项。",
  bioEn:
    "Hi, I am Weiwei Zhou, an M.S. graduate in Biomedical Engineering from Dalian University of Technology (DUT, 985/211, Outstanding Master's Thesis 2026), with a B.S. in Mathematics and Applied Mathematics from Jiangxi Normal University. My research focuses on Computational Pathology, Medical Image Analysis, and Generative AI (weakly paired H&E-to-IHC virtual staining, frequency-decoupled GAN-diffusion synergy, and colorectal cancer tumor budding detection). I have published 5 papers including first-author works in Information Fusion (IF=17.4), BSPC, and IEEE BIBM 2026, co-authored works in MICCAI 2026 and npj Digital Medicine (IF=18.0), and co-invented 1 published invention patent.",
  location: "大连 · 中国 (DUT)",
  avatarUrl: "/avatar.jpg",
  email: "zhouww@mail.dlut.edu.cn",
  accentTheme: "ocean" as const,
  researchInterests: [
    "计算病理学 (Computational Pathology)",
    "医学图像分析 (Medical Image Analysis)",
    "虚拟染色 (H&E-to-IHC Virtual Staining)",
    "肿瘤出芽检测 (Tumor Budding Detection)",
    "生成式 AI (GAN & Diffusion)",
    "对比学习与最优传输 (Contrastive Learning & OT)",
  ],
  skills: [
    "Python",
    "PyTorch",
    "OpenCV",
    "Git",
    "GAN / Diffusion",
    "目标检测 (YOLO)",
    "图像分割",
    "多模态融合",
    "最优传输 (OT)",
    "UNI 病理基础模型",
    "LaTeX",
  ],
  socialLinks: [
    { label: "GitHub", url: "https://github.com/weiwei0410zhou", icon: "github" },
    {
      label: "Google Scholar",
      url: "https://scholar.google.com/citations?user=WcGbeMIAAAAJ",
      icon: "scholar",
    },
    { label: "ORCID", url: "https://orcid.org/0009-0003-9704-6514", icon: "orcid" },
    { label: "大工邮箱", url: "mailto:zhouww@mail.dlut.edu.cn", icon: "mail" },
    { label: "QQ 邮箱", url: "mailto:1176003728@qq.com", icon: "mail" },
    { label: "Foxmail", url: "mailto:weiwei1zhou@foxmail.com", icon: "mail" },
    { label: "Gmail", url: "mailto:weiwei0410.zhou@gmail.com", icon: "mail" },
  ] satisfies SocialLink[],
  timeline: [
    {
      period: "2023.09 – 2026.06",
      title: "生物医学工程 · 硕士研究生（GPA 3.27/4.00）",
      titleEn: "M.S. in Biomedical Engineering (GPA 3.27/4.00)",
      organization: "大连理工大学（985 / 211）· 医学部",
      organizationEn: "Dalian University of Technology (985 / 211) · Faculty of Medicine",
      description:
        "主修机器学习、计算机视觉、优化方法；获评 2026 年度大连理工大学优秀硕士学位论文。",
      descriptionEn:
        "Coursework: Machine Learning, Computer Vision, Optimization Methods. Awarded 2026 DUT Outstanding Master's Thesis.",
      type: "education",
    },
    {
      period: "2025.06 – 2026.04",
      title: "虚拟染色与生成式计算病理核心课题（PCSC-StainNet / CTG-Fusion）",
      titleEn: "Generative Virtual Staining Research (PCSC-StainNet & CTG-Fusion)",
      organization: "大连理工大学计算病理研究课题",
      organizationEn: "Computational Pathology Research @ DUT",
      description:
        "围绕弱配对 H&E-to-IHC 染色迁移提出最优传输与对比学习融合（MIST-PR FID 降低 41.7%）以及频域解耦 GAN-扩散协同框架（FID 降低 33.2%，单次前向推理）。",
      descriptionEn:
        "Proposed OTPIC+WGC global-local fusion (41.7% FID drop on MIST-PR) and frequency-decoupled GAN-Diffusion synergy (33.2% FID drop with single-pass inference).",
      type: "experience",
    },
    {
      period: "2023.12 – 2025.04",
      title: "结直肠癌免疫组化切片肿瘤出芽检测（TB-YOLO & 国家发明专利）",
      titleEn: "Colorectal Cancer Tumor Budding Detection (TB-YOLO & Patent)",
      organization: "病理染色迁移与小目标检测课题",
      organizationEn: "Stain Transfer & Small Object Detection Project",
      description:
        "在 TBCMU（122 张 CK WSI、11,486 出芽标注）实现 F1=0.9076、AP50-95=0.862，形成一作 SCI 论文与国家发明专利（2025.08 公开）。",
      descriptionEn:
        "Achieved F1=0.9076 and AP50-95=0.862 on TBCMU (122 CK WSIs, 11,486 annotations), yielding a first-author journal paper and published invention patent.",
      type: "award",
    },
    {
      period: "2016.09 – 2021.06",
      title: "数学与应用数学 · 理学学士",
      titleEn: "B.S. in Mathematics and Applied Mathematics",
      organization: "江西师范大学 · 数学与信息科学学院",
      organizationEn: "Jiangxi Normal University · School of Mathematics and Statistics",
      description: "夯实数学分析、概率统计、最优化理论与算法建模基础，为后续最优传输与深度学习研究奠定根基。",
      descriptionEn:
        "Built strong foundations in mathematical analysis, probability, optimization, and algorithmic modeling.",
      type: "education",
    },
  ] satisfies TimelineEntry[],
  footerNote: "周伟伟 (Weiwei Zhou) · 大连理工大学生物医学工程 · 实时更新学术与生活空间",
};

export const REAL_RESEARCH_ITEMS = [
  {
    title:
      "Global-Local Information Fusion via Contrastive Learning and Optimal Transport for Weakly Paired H&E-to-IHC Stain Transfer",
    authors: "Weiwei Zhou (第一作者 1/10), et al.",
    venue: "Information Fusion (IF=17.4 · 中科院计算机科学一区 Top)",
    year: 2026,
    status: "Published" as const,
    highlight:
      "第一作者（1/10）· 提出 OTPIC 最优传输局部语义对应 + UNI 病理基础模型 WGC 全局对比约束，MIST-PR 数据集 FID 从 69.8 降至 40.7（降低 41.7%），KID 从 16.1 降至 2.1。",
    abstract:
      "Addressing slice misalignment and regional staining inconsistency in weakly paired H&E-to-IHC virtual staining, we design PCSC-StainNet combining Optimal Transport patch-level correspondence (OTPIC) with UNI pathology foundation model global contrastive alignment (WGC). Extensive evaluations across MIST-HER2, MIST-PR, CMU-CK, JS-P63, GD-CK, and GD-CD3 demonstrate substantial gains over 10 baselines.",
    tags: ["第一作者", "IF 17.4", "中科院一区 Top", "Virtual Staining", "Optimal Transport"],
    teaserUrl: "",
    pdfUrl: "",
    codeUrl: "https://github.com/weiwei0410zhou",
    projectUrl: "",
    bibtex: `@article{zhou2026globallocal,\n  title={Global-Local Information Fusion via Contrastive Learning and Optimal Transport for Weakly Paired H\\&E-to-IHC Stain Transfer},\n  author={Zhou, Weiwei and others},\n  journal={Information Fusion},\n  year={2026}\n}`,
    pinned: 1,
  },
  {
    title:
      "CTG-Fusion: Synergizing GAN and Diffusion Priors via Frequency-Decoupled Learning for Trustworthy Virtual Staining",
    authors: "Weiwei Zhou (第一作者 1/4), et al.",
    venue: "IEEE BIBM 2026 (CCF B 类 · Regular Paper · 录用率 19.48%)",
    year: 2026,
    status: "Published" as const,
    highlight:
      "第一作者（1/4）· 利用 Stable Diffusion v1.5 可微纹理监督与可靠性图加权反馈指导 CUT 生成器，融合 Fourier 频域与 Beer-Lambert 颜色约束；MIST-PR FID 降低 33.2%，推理仅需 GAN 单次前向。",
    abstract:
      "To mitigate GAN texture over-smoothing and diffusion sampling drift/latency, CTG-Fusion synergizes GAN and Stable Diffusion v1.5 priors via frequency-decoupled supervision, reliability-weighted feedback, Fourier/gradient/Beer-Lambert constraints, and UNI semantic guidance while keeping single-pass GAN inference speed.",
    tags: ["第一作者", "CCF B", "Regular Paper", "GAN + Diffusion", "Frequency Decoupling"],
    teaserUrl: "",
    pdfUrl: "",
    codeUrl: "https://github.com/weiwei0410zhou",
    projectUrl: "",
    bibtex: `@inproceedings{zhou2026ctgfusion,\n  title={CTG-Fusion: Synergizing GAN and Diffusion Priors via Frequency-Decoupled Learning for Trustworthy Virtual Staining},\n  author={Zhou, Weiwei and others},\n  booktitle={IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},\n  year={2026}\n}`,
    pinned: 1,
  },
  {
    title:
      "TB-YOLO: Automated tumor budding detection in immunohistochemistry slides of colorectal cancer",
    authors: "Weiwei Zhou (第一作者 1/7), et al.",
    venue: "Biomedical Signal Processing and Control (IF=5.7 · 中科院医学二区), 116, 109456",
    year: 2026,
    status: "Published" as const,
    highlight:
      "第一作者（1/7）· 针对 CK 染色弱阳性与出芽形态异质性，设计 SEAttention + C3k2/C2f_EMA + FASF-Head，在 TBCMU（122 张 WSI、11,486 出芽标注）实现 F1=0.9076、AP50-95=0.862。",
    abstract:
      "We propose TB-YOLO for automated tumor budding detection in colorectal cancer CK immunohistochemistry slides, integrating SEAttention for weak-positive signal enhancement, C3k2/C2f_EMA multi-scale representation, FASF-Head fusion, and CUT stain transfer preprocessing.",
    tags: ["第一作者", "IF 5.7", "中科院二区", "Tumor Budding", "YOLOv10"],
    teaserUrl: "",
    pdfUrl: "",
    codeUrl: "https://github.com/weiwei0410zhou",
    projectUrl: "",
    bibtex: `@article{zhou2026tbyolo,\n  title={TB-YOLO: Automated tumor budding detection in immunohistochemistry slides of colorectal cancer},\n  author={Zhou, Weiwei and others},\n  journal={Biomedical Signal Processing and Control},\n  volume={116},\n  pages={109456},\n  year={2026}\n}`,
    pinned: 1,
  },
  {
    title:
      "CIGTSurv: Clinical Information Guided Tri-Modal Survival Prediction with Local Prototype Association and Global Feature Alignment",
    authors: "Co-Author, Co-Author, Weiwei Zhou (第三作者 3/7), et al.",
    venue: "MICCAI 2026 (CCF B 类 · 医学影像顶会), pp. 140–150",
    year: 2026,
    status: "Published" as const,
    highlight:
      "第三作者（3/7）· 面向多模态临床生存预测，结合局部原型关联与全局特征对齐机制发表于医学影像顶级会议 MICCAI 2026。",
    abstract:
      "CIGTSurv introduces clinical information guided tri-modal survival prediction combining local prototype association with global cross-modal feature alignment.",
    tags: ["第三作者", "MICCAI 2026", "CCF B", "Tri-Modal Survival"],
    teaserUrl: "",
    pdfUrl: "",
    codeUrl: "",
    projectUrl: "",
    bibtex: `@inproceedings{cigtsurv2026miccai,\n  title={CIGTSurv: Clinical Information Guided Tri-Modal Survival Prediction with Local Prototype Association and Global Feature Alignment},\n  author={Others and Zhou, Weiwei},\n  booktitle={MICCAI},\n  pages={140--150},\n  year={2026}\n}`,
    pinned: 0,
  },
  {
    title:
      "Towards Cellular-Scale Interpretability in Pathology Foundation Models for Biomarker Assessment",
    authors: "Collaborators, Weiwei Zhou (第七作者 7/22), et al.",
    venue: "npj Digital Medicine (IF=18.0 · 中科院医学一区 Top)",
    year: 2026,
    status: "Published" as const,
    highlight:
      "第七作者（7/22）· 探索病理基础模型在细胞尺度的可解释性与生物标志物评估，发表于 Nature 旗下顶刊 npj Digital Medicine (IF=18.0)。",
    abstract:
      "Investigating cellular-scale interpretability mechanisms in pathology foundation models for trustworthy clinical biomarker assessment.",
    tags: ["IF 18.0", "中科院医学一区 Top", "Pathology Foundation Models", "Interpretability"],
    teaserUrl: "",
    pdfUrl: "",
    codeUrl: "",
    projectUrl: "",
    bibtex: `@article{cellular2026npj,\n  title={Towards Cellular-Scale Interpretability in Pathology Foundation Models for Biomarker Assessment},\n  author={Others and Zhou, Weiwei},\n  journal={npj Digital Medicine},\n  year={2026}\n}`,
    pinned: 0,
  },
  {
    title: "一种融合病理染色迁移和 YOLO 目标检测的肿瘤出芽自动识别方法",
    authors: "导师（第一发明人），周伟伟（第二发明人）",
    venue: "中国国家发明专利 · 已申请并公开（2025.08）",
    year: 2025,
    status: "Award" as const,
    highlight:
      "国家发明专利（导师第一发明人，本人第二发明人）· 融合病理染色迁移与 YOLO 目标检测，实现结直肠癌病理切片肿瘤出芽端到端自动识别。",
    abstract:
      "本发明公开了一种融合病理染色迁移与 YOLO 目标检测的肿瘤出芽自动识别方法，结合区域提取、虚拟染色迁移与多尺度小目标检测流程，提升临床病理判读效率与一致性。",
    tags: ["国家发明专利", "已公开 2025.08", "染色迁移", "肿瘤出芽识别"],
    teaserUrl: "",
    pdfUrl: "",
    codeUrl: "",
    projectUrl: "",
    bibtex: "",
    pinned: 0,
  },
];

export const REAL_PROJECTS = [
  {
    title: "PCSC-StainNet · 弱配对虚拟染色全局与局部融合框架",
    tagline: "MIST-PR FID 69.8 → 40.7 (↓41.7%) · KID 16.1 → 2.1 · Information Fusion (IF=17.4)",
    description:
      "针对相邻病理切片错位与区域染色不一致难题，基于 CUT (ResNet-9/PatchGAN) 设计 OTPIC 最优传输模块建立非像素对齐的局部语义对应，并结合 UNI 病理基础模型聚合 WSI 全局表征通过 WGC 对比学习补充上下文。在公开 MIST-HER2、MIST-PR 及 4 个私有中心（CMU-CK、JS-P63、GD-CK、GD-CD3）上全面领先 10 种主流方法。",
    techStack: ["PyTorch", "Optimal Transport", "UNI Foundation Model", "CUT / PatchGAN", "Contrastive Learning"],
    category: "核心科研课题 (2025.06–2026.01)",
    coverUrl: "",
    demoUrl: "",
    repoUrl: "https://github.com/weiwei0410zhou",
    status: "已上线" as const,
    pinned: 1,
  },
  {
    title: "CTG-Fusion · 频域解耦 GAN 与扩散协同虚拟染色",
    tagline: "MIST-PR FID ↓33.2% · 单次 GAN 前向推理 · IEEE BIBM 2026 Regular Paper",
    description:
      "针对 GAN 纹理过平滑及扩散模型推理昂贵与语义漂移痛点，以 Stable Diffusion v1.5 构建可微纹理监督，通过可靠性图加权反馈指导 CUT 生成器，并融合 Fourier 频域约束、空间梯度、Beer-Lambert 染色物理定律与 UNI 语义指导。在 MIST-HER2/PR 及私有 GD-CK（12 对 WSI）达到 FID 52.3 / 46.6 / 41.7，且推理阶段零扩散迭代采样。",
    techStack: ["PyTorch", "Stable Diffusion v1.5", "Fourier Frequency", "Beer-Lambert Prior", "UNI"],
    category: "核心科研课题 (2025.12–2026.04)",
    coverUrl: "",
    demoUrl: "",
    repoUrl: "https://github.com/weiwei0410zhou",
    status: "已上线" as const,
    pinned: 1,
  },
  {
    title: "TB-YOLO · 结直肠癌免疫组化切片肿瘤出芽自动检测系统",
    tagline: "TBCMU 11,486 标注 · F1=0.9076 · AP50-95=0.862 · BSPC + 国家发明专利",
    description:
      "面向 CK 染色中弱阳性信号、出芽形态异质性及尺度剧烈变化挑战，基于 YOLOv10 引入 SEAttention 增强弱阳性特征、C3k2/C2f_EMA 捕捉多尺度形态、FASF-Head 跨层融合检测特征，并结合 CUT 染色迁移构建端到端区域提取与后处理流程。在 122 张 CK WSI（3,267 图像、11,486 出芽标注）上 F1 达 0.9076（较 YOLOv10-s 提升 0.93%）。",
    techStack: ["PyTorch", "YOLOv10", "SEAttention", "C2f_EMA", "FASF-Head", "OpenCV"],
    category: "核心科研课题 (2023.12–2025.04)",
    coverUrl: "",
    demoUrl: "",
    repoUrl: "https://github.com/weiwei0410zhou",
    status: "开源工具" as const,
    pinned: 1,
  },
  {
    title: "Personal Academic & Digital Garden OS",
    tagline: "本网站开源架构 · Next.js + Turso 云端 SQLite 实时更新系统",
    description:
      "苹果液态玻璃美学个人学术与生活空间，支持中英双语一键切换、Spotlight 全站搜索、文章 TOC 与 LaTeX 公式渲染、剪贴板 Ctrl+V 截图直传及 Markdown 整站双向导入导出。",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Turso LibSQL", "Netlify"],
    category: "全栈个人作品",
    coverUrl: "",
    demoUrl: "/",
    repoUrl: "https://github.com/weiwei0410zhou/zay-personal-website",
    status: "持续迭代" as const,
    pinned: 0,
  },
];

export const REAL_POSTS = [
  {
    slug: "pcsc-stainnet-optimal-transport-virtual-staining",
    title: "科研复盘：弱配对 H&E-to-IHC 虚拟染色中的最优传输与全局对比融合（PCSC-StainNet）",
    summary:
      "深度解析 Information Fusion (IF=17.4) 一作工作 PCSC-StainNet 的问题建模、OTPIC 最优传输局部对应与 UNI 病理基础模型全局对齐设计。",
    category: "科研笔记",
    tags: ["计算病理", "虚拟染色", "最优传输", "Information Fusion"],
    pinned: 1,
    content: `## 1. 为什么弱配对 H&E-to-IHC 虚拟染色很困难？

在临床病理采集流程中，同一组织块的 H&E 与 IHC（如 HER2、PR、CK、P63、CD3）通常来自**相邻物理切片**，不可避免存在：

- **非刚性局部错位**：相邻切片在制片、展片与扫描过程中发生微米级形变，像素级 L1/L2 损失会直接引入重影与模糊；
- **区域染色异质性**：仅靠局部 Patch 判别器往往缺乏整张全切片（WSI）级别的全局语义上下文约束。

## 2. 核心设计：OTPIC 局部最优传输 + WGC 全局语义对比

在 CUT（ResNet-9 / PatchGAN）基础上，我们联合建模局部几何与全局语义：

1. **OTPIC（Optimal Transport Patch-level Semantic Correspondence）**：通过 Sinkhorn 最优传输矩阵 $T^*$ 在特征空间自动寻找非像素对齐的软对应关系：

$$
\\min_{T \\in \\Pi(a, b)} \\langle T, C \\rangle - \\varepsilon H(T)
$$

2. **WGC（WSI-level Global Contrastive Alignment）**：借助 **UNI 病理基础模型**提取高判别病理特征并聚合 WSI 全局表征，在对比学习空间拉近同源组织表达、推远异源干扰。

## 3. 多中心实验表现

在公开 **MIST-HER2**、**MIST-PR** 与 4 个私有队列（CMU-CK、JS-P63、GD-CK、GD-CD3）对比 10 种方法：

| 数据集与指标 | Baseline (CUT) | PCSC-StainNet (Ours) | 相对提升 |
|---|---|---|---|
| MIST-PR · FID ↓ | 69.8 | **40.7** | **↓ 41.7%** |
| MIST-PR · KID (×10³) ↓ | 16.1 | **2.1** | **显著降低** |

> 实验表明：最优传输驱动的局部对齐与基础模型引导的全局对比具有高度互补性。`,
  },
  {
    slug: "ctg-fusion-gan-diffusion-frequency-decoupling",
    title: "科研笔记：用频域解耦协同 GAN 与扩散先验——实现单次前向可信虚拟染色（CTG-Fusion）",
    summary:
      "总结 IEEE BIBM 2026 Regular Paper (录用率 19.48%) 工作 CTG-Fusion：如何把 Stable Diffusion 的细腻纹理蒸馏进单步 GAN 生成器。",
    category: "科研笔记",
    tags: ["GAN", "Diffusion", "频域解耦", "IEEE BIBM"],
    pinned: 1,
    content: `## 1. GAN 与扩散模型在虚拟染色中的“两难困境”

- **纯 GAN 路线**：单次前向推理极快，但容易在细胞核高频纹理处出现过平滑（over-smoothing）；
- **纯扩散路线**：高频纹理逼真，但多步迭代采样在千兆像素级 WSI 推理中成本极高，且易发生病理结构语义漂移。

## 2. CTG-Fusion：训练期协同，推理期极速

核心思想是**“把扩散先验作为训练期可微纹理导师，推理期仅保留轻量 GAN 单次前向”**：

- **Stable Diffusion v1.5 可微纹理监督 + 可靠性图加权反馈**：仅在高置信区域传递高频纹理梯度，抑制扩散幻觉；
- **物理与频域联合约束**：引入 **Fourier 频域损失**、空间梯度损失、**Beer-Lambert 染色吸光度物理约束** 与 **UNI 语义指导**。

## 3. 关键实测结果

在公开 MIST-HER2、MIST-PR 及私有 GD-CK（12 对 WSI，2,512 训练 / 1,021 测试 Patch）上：

- 三队列 FID 分别达到 **52.3 / 46.6 / 41.7**；
- 在 MIST-PR 上相比 CUT 将 FID 降低 **33.2%**，同时推理阶段**完全无需扩散迭代采样**！`,
  },
  {
    slug: "tb-yolo-colorectal-tumor-budding-detection",
    title: "工程与科研实战：结直肠癌免疫组化切片的肿瘤出芽小目标检测（TB-YOLO）",
    summary:
      "分享 BSPC (IF=5.7) 一作论文与国家发明专利背后的核心设计：如何攻克 CK 染色弱阳性信号与多尺度出芽异质性。",
    category: "工程实战",
    tags: ["目标检测", "YOLOv10", "肿瘤出芽", "发明专利"],
    pinned: 0,
    content: `## 1. 临床与算法挑战

肿瘤出芽（Tumor Budding）是结直肠癌极具价值的独立预后指标，但在免疫组化（CK）切片中存在三大痛点：

1. **弱阳性信号难辨识**：部分孤立或小簇肿瘤细胞染色极浅；
2. **形态高度异质与尺度跨度大**：1–4 个细胞组成的出芽团块在视野中占比极小；
3. **跨中心染色风格差异**影响泛化。

## 2. 网络与系统流程创新

基于 **YOLOv10** 构建端到端流程：

- **SEAttention**：通道注意力放大弱阳性染色响应；
- **C3k2 / C2f_EMA**：高效多尺度注意力提取出芽微结构形态特征；
- **FASF-Head**：跨尺度自适应特征融合检测头；
- **CUT 染色迁移前置模块**：统一跨批次染色域分布，并已申请公开国家发明专利（2025.08）。

## 3. 大规模数据集验证（TBCMU）

在 **122 张 CK 染色 WSI、3,267 张图像、11,486 个肿瘤出芽标注** 上完成系统对比与 4 模块消融：

- **TB-YOLO-s**：` + "`F1 = 0.9076`" + `、` + "`AP50-95 = 0.862`" + `，F1 较 YOLOv10-s 提升 **0.93 个百分点**。`,
  },
];

export const REAL_MOMENTS = [
  {
    content:
      "个人学术与生活数字花园 V2.0 正式部署上线！把在大连理工大学硕士期间的 5 篇论文（Information Fusion / npj Digital Medicine / BSPC / IEEE BIBM / MICCAI）、发明专利与三大科研课题全部整理上墙，欢迎同行与朋友常来看看、在留言板交流！",
    mood: "里程碑",
    location: "大连理工大学",
    tags: ["学术主页", "2026优硕", "计算病理"],
    pinned: 1,
  },
  {
    content:
      "回看从 TB-YOLO 到 PCSC-StainNet 再到 CTG-Fusion 的三年课题演进：从最初啃小目标检测弱阳性特征，到把最优传输与 UNI 病理基础模型融入弱配对虚拟染色，再到频域解耦协同 GAN 与 Diffusion，每一步消融实验都见证了踏实的积累。",
    mood: "复盘",
    location: "大连 · 实验室",
    tags: ["虚拟染色", "科研复盘"],
    pinned: 0,
  },
  {
    content:
      "以后无论是新跑出来的实验曲线、读论文时的灵光一现，还是在大连海边随手拍下的晚霞，都可以直接手机打开后台 Ctrl+V / 一键上传实时记录在这里啦。",
    mood: "生活",
    location: "大连",
    tags: ["日常", "数字花园"],
    pinned: 0,
  },
];

export const REAL_COLLECTIONS: Array<{
  type: CollectionType;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  linkUrl: string;
  category: string;
  rating: number;
  status: string;
  meta: Record<string, string>;
}> = [
  {
    type: "photo",
    title: "大连校园与海风时刻",
    subtitle: "大连理工大学 · 校园记忆",
    description: "可在后台随时上传或 Ctrl+V 粘贴你的高清校园、旅行与实验生活照片。",
    imageUrl: "",
    linkUrl: "",
    category: "校园光影",
    rating: 5,
    status: "精选",
    meta: { location: "Dalian" },
  },
  {
    type: "photo",
    title: "深夜调参与论文定稿",
    subtitle: "2026 · 实验室记录",
    description: "每一次消融表格收官和稿件录用邮件弹出，都是最难忘的瞬间。",
    imageUrl: "",
    linkUrl: "",
    category: "科研日常",
    rating: 5,
    status: "精选",
    meta: { location: "DUT Lab" },
  },
  {
    type: "bookmark",
    title: "UNI Pathology Foundation Model (Mahmood Lab)",
    subtitle: "计算病理通用视觉基础模型",
    description: "在 PCSC-StainNet 与 CTG-Fusion 中高频使用的病理表征基础模型参考仓库。",
    imageUrl: "",
    linkUrl: "https://github.com/mahmoodlab/UNI",
    category: "计算病理",
    rating: 5,
    status: "核心参考",
    meta: {},
  },
  {
    type: "bookmark",
    title: "MICCAI / IEEE BIBM / Information Fusion",
    subtitle: "医学影像与多模态融合顶会顶刊",
    description: "持续追踪计算病理、虚拟染色与多模态临床预测前沿工作。",
    imageUrl: "",
    linkUrl: "https://arxiv.org/list/cs.CV/recent",
    category: "学术前沿",
    rating: 5,
    status: "常用",
    meta: {},
  },
  {
    type: "media",
    title: "Deep Learning（深度学习花书）",
    subtitle: "Ian Goodfellow et al. · 经典教材",
    description: "常读常新的深度学习数学与优化直觉参考书。",
    imageUrl: "",
    linkUrl: "",
    category: "书籍",
    rating: 5,
    status: "已读",
    meta: { year: "2024" },
  },
];
