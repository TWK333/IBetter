---
name: IBetter 项目初始化脚手架
overview: 初始化 IBetter 马来西亚发票自动生成项目，基于 Next.js 14 App Router + TypeScript + Tailwind CSS 搭建前后端一体化脚手架，落地大厂级目录规范、Editorial/Luxury 美学风格，并交付 InvoiceGenerator 核心模块（对话+表单双模式）的完整代码脚手架与 PDF 导出能力。
design:
  architecture:
    framework: react
    component: mui
  styleKeywords:
    - Royal Blue
    - Gradient
    - White & Black
    - Editorial Serif
    - Tabular Nums
    - FinTech Refined
    - Asymmetric Grid
    - Restrained Motion
  fontSystem:
    fontFamily: Playfair Display + PT Sans
    heading:
      size: 56px
      weight: 600
    subheading:
      size: 24px
      weight: 500
    body:
      size: 15px
      weight: 400
  colorSystem:
    primary:
      - "#1E3A8A"
      - "#2563EB"
      - "#60A5FA"
    background:
      - "#FFFFFF"
      - "#F8FAFC"
      - "#EEF2FF"
    text:
      - "#0A0A0A"
      - "#1F2937"
      - "#6B7280"
    functional:
      - "#16A34A"
      - "#DC2626"
      - "#F59E0B"
      - "#2563EB"
todos:
  - id: bootstrap-project
    content: 初始化 Next.js 14 + TS + Tailwind 工程，配置 ESLint/Prettier（命名规范+分号）、tsconfig 别名、package.json 依赖、.env.example、README
    status: completed
  - id: theme-and-globals
    content: 使用 [skill:frontend-design] 配置 Tailwind 主题（Ivory/Ink 色板、Serif+Sans 字阶、阴影/间距）、globals.css 噪点背景与 CSS 变量、next/font 注入字体、根 layout 与 TopNav 公共组件
    status: completed
    dependencies:
      - bootstrap-project
  - id: core-libs-and-schema
    content: 搭建 lib 基础设施：analytics/pageIds、storage(__ibi_*__)、logger、cn、formatters、constants；定义 Prisma schema（Company/Client/Invoice/LineItem）与 Zod validators；完成 lib/db mock 开关
    status: completed
    dependencies:
      - bootstrap-project
  - id: shared-ui-components
    content: 使用 [skill:frontend-design] 实现公共组件（Button/Input/Select/Card/EmptyState/Skeleton/Toast）五件套，强制 `ibi-` 前缀与 className 属性，落地 Editorial 视觉
    status: completed
    dependencies:
      - theme-and-globals
  - id: state-and-services
    content: 实现 Zustand Stores（useInvoiceDraftStore 双模共享 + LocalStorage 持久化、useUiStore）与 services/invoiceService 前端 API 封装
    status: completed
    dependencies:
      - core-libs-and-schema
  - id: api-routes
    content: 实现 API Routes：/api/invoices CRUD、/api/invoices/[id]/export（PDF 主力、Word/Excel 返回 501）、/api/health；统一 Zod 校验与错误响应
    status: completed
    dependencies:
      - core-libs-and-schema
  - id: invoice-generator-core
    content: 使用 [skill:frontend-design] 实现 InvoiceGenerator 五件套完整脚手架：ModeSwitcher、ConversationFlow（问题树驱动）、FormEditor（RHF+Zod）、LineItemsEditor（SST/小计联动）、InvoicePreview（实时画布+Amount in Words）、ExportToolbar
    status: completed
    dependencies:
      - shared-ui-components
      - state-and-services
  - id: pdf-exporter
    content: 基于 @react-pdf/renderer 实现 InvoiceDocument 与 pdfExporter，策略工厂接入导出器；Word/Excel 占位抛 NotImplemented
    status: completed
    dependencies:
      - invoice-generator-core
      - api-routes
  - id: pages-dashboard-and-list
    content: 使用 [skill:frontend-design] 实现 Dashboard 首页（Hero+最近发票+快捷入口）与 Invoices 列表页（表格+筛选+状态徽章），接入打点
    status: completed
    dependencies:
      - shared-ui-components
      - state-and-services
  - id: docs-and-verification
    content: 完善 README（启动/规范/目录/打点表）、创建 progress/ 目录及 9 份阶段文档（phase-2 导出 / phase-3 DB / phase-4 Auth / phase-5 LHDN / phase-6 响应式 / phase-7 AI / phase-8 面板 / backlog / README）、补充 not-found 与 error 边界、跑通 lint/type-check，校验单文件 ≤500 行与规范合规
    status: completed
    dependencies:
      - invoice-generator-core
      - pdf-exporter
      - pages-dashboard-and-list
---

## Product Overview

IBetter 是一个面向马来西亚发票场景的自动化 Invoice 生成工具。通过"对话 + 表单"双模交互，引导用户在几分钟内采集卖方/买方/行项目等关键信息，自动套用专业模板生成可预览、可编辑、可导出（PDF 优先，Word/Excel 二期）的 Invoice。本次执行 0→1 冷启动，铺设完整项目脚手架并深度实现 InvoiceGenerator 核心功能。

## Core Features

- **对话式信息采集**：Chatbot 风格的渐进问答流程，支持跳过、回溯、修改历史回答
- **表单模式切换**：主流程可一键切换至传统分区表单，信息结构可视化、字段可回溯编辑
- **马来西亚发票专属字段**：支持 SSM / SST / TIN / MYR 币种 / SST 税率 / Amount in Words 等本地化字段，并为 LHDN e-Invoice 字段预留扩展位
- **Invoice 实时预览**：右侧画布实时渲染最终票据样式，所见即所得
- **PDF 导出**：一键导出高保真 PDF（Word/Excel 二期）
- **草稿与最近客户**：LocalStorage 持久化草稿与常用客户，避免重复输入
- **Invoice 列表与管理**：列表页查看历史发票、复用模板、再次导出

## Visual Effect

Royal Editorial 基调——纯白/柔白底 + 宝蓝主色 + 宝蓝渐变 + 黑色文本强对比，辅以衬线显示字体与 Sans 正文字体、大留白、非对称布局与克制的进场动画。关键数字与 CTA 以宝蓝渐变承托，呈现金融科技般的精致、信赖与现代感。

## Tech Stack Selection

- **语言 & 框架**：TypeScript 5.x + Next.js 14 (App Router) + React 18
- **样式**：Tailwind CSS 3.x + CSS Variables（主题 token）+ 组件级 `ibi-` 前缀类名
- **状态管理**：Zustand（轻量、避免 Context 重渲染；草稿/对话状态）+ React Hook Form + Zod（表单 & 校验）
- **数据层（Schema-first，连接留 TODO）**：Prisma ORM + PostgreSQL（Schema 本轮定义，`DATABASE_URL` 连接留 TODO；API Route 内数据访问通过 `lib/db` 抽象层，初期可返回 mock）
- **PDF 导出**：`@react-pdf/renderer`（与 React 组件模型一致，SSR 友好，易维护）；Word/Excel 预留导出器接口（二期 `docx` / `exceljs`）
- **UI 原子能力**：`lucide-react`（图标）、`framer-motion`（高影响动效；CSS-only 优先）、`clsx` + `tailwind-merge`（className 合并）
- **部署**：Vercel（Next.js 原生支持；API Route 作为 Serverless Function）
- **工程化**：ESLint（next/core-web-vitals + @typescript-eslint）+ Prettier + lint-staged + Husky；分号强制、命名规范 ESLint 规则内置

## Implementation Approach

- **策略**：采用 Next.js App Router 的 Server/Client Components 混合架构。列表/预览走 Server Component 利于 SEO 与首屏；InvoiceGenerator 交互核心为 Client Component。通过"组件五件套"强制业务逻辑（`_hooks.ts`）、纯函数（`_util.ts`）、配置（`_config.ts`）、类型（`type.d.ts`）、UI 骨架（`index.tsx`）彻底解耦，保证单文件 ≤500 行。
- **对话 + 表单双模**：对话与表单共享同一份 Zustand Store（`useInvoiceDraftStore`），确保模式切换时数据无损。对话流程由 `_config.ts` 中的"问题树"配置驱动，新增问题只需改配置无需改逻辑。
- **PDF 导出**：构建统一 `InvoiceDocument`（`@react-pdf/renderer` 组件），通过 API Route `/api/invoices/[id]/export?format=pdf` 服务端渲染流式返回；前端亦可客户端直出预览 Blob，性能与体验兼顾。
- **性能与复杂度**：对话步骤 O(n) 渲染仅当前卡片；预览 Canvas 通过 `useDeferredValue` 节流；PDF 生成为按需触发，避免阻塞主流程。
- **可扩展性**：导出器采用策略模式（`exporters/pdfExporter.ts` / `wordExporter.ts` / `excelExporter.ts` 共用 `InvoiceExporter` 接口），二期扩展零侵入。

## Implementation Notes

- **规范落地**：`.eslintrc` 增加命名规则（PascalCase 组件、camelCase hooks、UPPER_SNAKE_CASE 常量）与行尾分号；`tailwind.config.ts` 中 `content` 覆盖 `app/` & `components/`；严禁组件私设 `font-family`（字体仅在 `app/layout.tsx` 通过 `next/font` 注入）。
- **打点集中管理**：`lib/analytics/pageIds.ts` 集中定义所有 `pageId` / `buttonId`（1-3-2 进制，IBetter Level 1 = `11`），通过 `useAnalytics()` Hook 统一上报；避免散落魔法数字。
- **Storage 封装**：`lib/storage/index.ts` 封装 `__ibi_*__` 命名空间，带 JSON 序列化、过期时间、SSR 安全保护（typeof window 判断）。
- **className 合规**：所有独立组件通过 `cn()` 合并外部 `className`；页面顶层强制 `{page}-container` + `ibi-` 前缀。
- **日志**：`lib/logger.ts` 薄封装，开发环境输出、生产环境仅 error；禁止日志 PII（如完整税号）。
- **DB 留空策略**：`lib/db/index.ts` 导出 Prisma Client 单例 + mock 开关；API Route 在 `process.env.DATABASE_URL` 未配置时走 mock 数据，保证 0 配置即可本地跑通。
- **安全**：所有 API Route 入参 Zod 校验；金额字段统一使用 `decimal.js` 避免浮点误差。

## Architecture Design

### 分层架构

- **展示层（Presentation）**：`app/` 页面路由 + `components/` 公共组件 + 各页面 `components/` 局部组件
- **业务逻辑层（Domain）**：各模块 `_hooks.ts` + Zustand Store（`stores/`）
- **工具层（Utils）**：`_util.ts` 纯函数 + `lib/` 跨模块通用工具（analytics / storage / logger / cn / formatters）
- **数据访问层（Data）**：`lib/db/` Prisma 抽象 + `app/api/` Routes + `services/` 客户端 API 封装
- **导出层（Exporters）**：`lib/exporters/` 策略模式（PDF 主力，Word/Excel 占位）

### 关键数据流

```mermaid
flowchart LR
    U[用户对话/表单输入] --> S[useInvoiceDraftStore]
    S --> P[InvoicePreview 实时渲染]
    S --> L[__ibi_draft_invoice__ LocalStorage]
    S --> API[/api/invoices POST/]
    API --> DB[(Prisma / PostgreSQL TODO)]
    API --> EXP[lib/exporters/pdfExporter]
    EXP --> PDF[PDF Blob 下载]
```

## Directory Structure

### Directory Structure Summary

IBetter 项目从零搭建，完整铺设 Next.js 14 App Router 架构。根目录含配置文件、`app/` 路由、`components/` 公共组件、`lib/` 跨模块工具、`prisma/` 数据模型、`public/` 静态资源、`stores/` 全局状态、`services/` API 客户端、`types/` 全局类型。InvoiceGenerator 作为核心功能，严格遵守组件五件套并深度实现对话/表单/预览/导出完整链路。

```
IBetter/
├── .eslintrc.json                          # [NEW] ESLint 配置：next/core-web-vitals + 命名规范规则 + 分号强制
├── .prettierrc                             # [NEW] Prettier 配置：semi=true、singleQuote、printWidth=100
├── .gitignore                              # [NEW] 标准 Next.js + Prisma + .env 忽略
├── .env.example                            # [NEW] 环境变量模板（DATABASE_URL 留 TODO、NEXT_PUBLIC_ANALYTICS_ENABLED）
├── next.config.mjs                         # [NEW] Next.js 配置：images domains、experimental.typedRoutes
├── tailwind.config.ts                      # [NEW] Tailwind 主题：CSS 变量色板（宝蓝/白/黑）、宝蓝渐变工具类、字号阶梯、shadow、spacing、content 覆盖
├── postcss.config.mjs                      # [NEW] PostCSS + Tailwind
├── tsconfig.json                           # [NEW] 路径别名 @/* → ./* ，strict 开启
├── package.json                            # [NEW] 依赖：next 14, react 18, @react-pdf/renderer, zustand, react-hook-form, zod, prisma, @prisma/client, lucide-react, framer-motion, clsx, tailwind-merge, decimal.js
├── README.md                               # [NEW] 项目说明、启动指引、规范速览、目录导航
│
├── prisma/
│   └── schema.prisma                       # [NEW] 数据模型：Company / Client / Invoice / LineItem / InvoiceStatus 枚举；预留 LHDN e-Invoice 字段
│
├── public/
│   ├── fonts/                              # [NEW] （可选）自托管字体文件占位（kebab-case）
│   ├── images/
│   │   └── logo-placeholder.svg            # [NEW] 占位 Logo
│   └── textures/
│       └── grid-overlay.svg            # [NEW] 极淡透明网格/点阵装饰（替代噪点，契合白底宝蓝氛围）
│
├── app/
│   ├── layout.tsx                          # [NEW] 根布局：next/font 注入 Playfair Display（衬线显示）+ Inter 替代的 PT Sans（正文）、全局 Providers、宝蓝/白/黑主题 CSS 变量
│   ├── page.tsx                            # [NEW] 首页/Dashboard（pageId=1100101）：Hero + 最近 Invoice + 快捷入口，宝蓝渐变大字报风
│   ├── globals.css                         # [NEW] 全局样式：CSS 变量定义（--ibi-color-primary-*, --ibi-gradient-primary, --ibi-color-bg-*, --ibi-color-ink-*）、reset、左上角宝蓝 radial 辉光、scroll-behavior
│   ├── not-found.tsx                       # [NEW] 404 页
│   ├── error.tsx                           # [NEW] 全局错误边界
│   │
│   ├── invoices/
│   │   ├── page.tsx                        # [NEW] Invoice 列表页（pageId=1100201）：表格/卡片切换、筛选、搜索
│   │   └── components/
│   │       ├── InvoiceListTable/
│   │       │   ├── index.tsx               # [NEW] 列表 UI 骨架（骨架屏 + 空态 + 分页）
│   │       │   ├── _hooks.ts               # [NEW] 列表数据获取、分页、排序状态
│   │       │   ├── _util.ts                # [NEW] 金额/日期格式化
│   │       │   ├── _config.ts              # [NEW] 列定义、pageId/buttonId 常量
│   │       │   └── type.d.ts               # [NEW] InvoiceListItem 类型
│   │       └── InvoiceStatusBadge/
│   │           ├── index.tsx               # [NEW] 状态徽章（Draft/Sent/Paid/Overdue）
│   │           ├── _config.ts              # [NEW] 状态→颜色映射
│   │           └── type.d.ts               # [NEW] 状态类型
│   │
│   ├── invoice/
│   │   └── generator/
│   │       ├── page.tsx                    # [NEW] InvoiceGenerator 入口页（pageId=1100301/1100302）：左侧交互区 + 右侧预览
│   │       ├── layout.tsx                  # [NEW] 生成器专属布局（双栏、进度条、模式切换）
│   │       └── components/
│   │           ├── ModeSwitcher/           # 对话/表单模式切换器（组件五件套）
│   │           │   ├── index.tsx
│   │           │   ├── _hooks.ts
│   │           │   ├── _util.ts
│   │           │   ├── _config.ts
│   │           │   └── type.d.ts
│   │           ├── ConversationFlow/       # [NEW] 对话模式核心
│   │           │   ├── index.tsx           # 消息列表 + 当前问题卡片 + 历史回溯
│   │           │   ├── _hooks.ts           # 问题流转、答案写入 Store、跳过/回退
│   │           │   ├── _util.ts            # 答案校验、格式化
│   │           │   ├── _config.ts          # 问题树配置（Seller→Buyer→Items→Tax→Review）、pageId=1100301
│   │           │   ├── type.d.ts           # Question/Answer/Message 类型
│   │           │   └── index.scss          # 气泡样式、打字机动画
│   │           ├── FormEditor/             # [NEW] 表单模式核心
│   │           │   ├── index.tsx           # 分区表单（Seller/Buyer/Items/Summary）
│   │           │   ├── _hooks.ts           # react-hook-form + Zod resolver，与 Store 双向同步
│   │           │   ├── _util.ts            # Zod Schema 构建、错误聚合
│   │           │   ├── _config.ts          # 字段配置、pageId=1100302
│   │           │   └── type.d.ts           # FormValues 类型
│   │           ├── LineItemsEditor/        # [NEW] 行项目动态增删表格
│   │           │   ├── index.tsx
│   │           │   ├── _hooks.ts           # field array 管理、小计联动
│   │           │   ├── _util.ts            # SST 计算、四舍五入 decimal.js
│   │           │   ├── _config.ts          # SST 税率选项
│   │           │   └── type.d.ts
│   │           ├── InvoicePreview/         # [NEW] 实时预览画布
│   │           │   ├── index.tsx           # 纸张样式、页眉页脚、水印
│   │           │   ├── _hooks.ts           # useDeferredValue 节流、缩放控制
│   │           │   ├── _util.ts            # 数字转英文大写（Amount in Words）
│   │           │   ├── _config.ts          # 纸张尺寸、边距常量
│   │           │   ├── type.d.ts
│   │           │   └── index.scss          # 纸张阴影、打印媒体查询
│   │           └── ExportToolbar/          # [NEW] 导出工具栏
│   │               ├── index.tsx           # PDF 按钮主推，Word/Excel 置灰"Coming Soon"
│   │               ├── _hooks.ts           # 导出调用 + loading/错误
│   │               ├── _config.ts          # 导出格式配置、buttonId=1100301001
│   │               └── type.d.ts
│   │
│   └── api/
│       ├── invoices/
│       │   ├── route.ts                    # [NEW] GET 列表 / POST 创建，Zod 校验、错误统一响应
│       │   └── [id]/
│       │       ├── route.ts                # [NEW] GET/PUT/DELETE 单条
│       │       └── export/
│       │           └── route.ts            # [NEW] 导出（?format=pdf 主力；word/excel 返回 501）
│       └── health/
│           └── route.ts                    # [NEW] 健康检查
│
├── components/                             # 公共组件（所有组件遵守五件套 + ibi- 前缀 + className 属性）
│   ├── Button/
│   │   ├── index.tsx                       # [NEW] 主按钮（variant: primary 宝蓝渐变 / ghost 幽灵 / link 文字链接）
│   │   ├── _config.ts
│   │   ├── type.d.ts
│   │   └── index.scss
│   ├── Input/
│   │   ├── index.tsx                       # [NEW] 输入框（含 label/error/hint）
│   │   ├── _util.ts
│   │   └── type.d.ts
│   ├── Select/
│   │   ├── index.tsx                       # [NEW] 下拉选择
│   │   └── type.d.ts
│   ├── Card/
│   │   ├── index.tsx                       # [NEW] 卡片（白底细灰线，悬停显露宝蓝 accent）
│   │   └── type.d.ts
│   ├── EmptyState/
│   │   └── index.tsx                       # [NEW] 空态
│   ├── Skeleton/
│   │   └── index.tsx                       # [NEW] 骨架屏
│   ├── Toast/
│   │   ├── index.tsx                       # [NEW] 轻提示
│   │   └── _hooks.ts
│   └── TopNav/
│       ├── index.tsx                       # [NEW] 顶部导航（Logo + 路由 + 用户入口）
│       └── _config.ts
│
├── lib/
│   ├── analytics/
│   │   ├── index.ts                        # [NEW] useAnalytics Hook + trackPage/trackClick，SSR 安全
│   │   └── pageIds.ts                      # [NEW] 集中定义所有 pageId/buttonId（1-3-2 进制，Level1=11）
│   ├── storage/
│   │   └── index.ts                        # [NEW] __ibi_*__ 命名空间封装，JSON + 过期 + SSR 保护
│   ├── db/
│   │   ├── index.ts                        # [NEW] Prisma Client 单例 + mock 开关（DATABASE_URL 未设置时）
│   │   └── mock.ts                         # [NEW] 内存 mock 数据，便于 0 配置跑通
│   ├── exporters/
│   │   ├── index.ts                        # [NEW] InvoiceExporter 策略接口 + 工厂
│   │   ├── pdfExporter.tsx                 # [NEW] @react-pdf/renderer 实现 InvoiceDocument
│   │   ├── wordExporter.ts                 # [NEW] 二期占位，抛 NotImplemented
│   │   └── excelExporter.ts                # [NEW] 二期占位，抛 NotImplemented
│   ├── validators/
│   │   └── invoice.ts                      # [NEW] Zod Schema：Seller/Buyer/LineItem/Invoice
│   ├── formatters/
│   │   ├── currency.ts                     # [NEW] MYR 格式化（decimal.js）
│   │   ├── date.ts                         # [NEW] 日期本地化
│   │   └── numberToWords.ts                # [NEW] 金额转英文大写
│   ├── logger.ts                           # [NEW] 薄日志封装，env 感知
│   ├── cn.ts                               # [NEW] clsx + tailwind-merge 合并 className
│   └── constants/
│       ├── malaysia.ts                     # [NEW] SST 税率、币种常量
│       └── app.ts                          # [NEW] 应用级常量（UPPER_SNAKE_CASE）
│
├── services/
│   └── invoiceService.ts                   # [NEW] 前端侧 API 客户端封装（fetch + 类型），与 API Route 契约对齐
│
├── stores/
│   ├── useInvoiceDraftStore.ts             # [NEW] Zustand：草稿、对话进度、模式切换，接入 LocalStorage 持久化
│   └── useUiStore.ts                       # [NEW] Zustand：Toast、模态、全局 loading
│
└── types/
    ├── invoice.d.ts                        # [NEW] Invoice/Client/Company/LineItem 全局类型
    ├── api.d.ts                            # [NEW] API 请求/响应契约
    └── global.d.ts                         # [NEW] 模块声明扩展
```

## Key Code Structures

```ts
// lib/analytics/pageIds.ts —— 打点 ID 集中管理（1-3-2 进制，Level1=11）
export const PAGE_IDS = {
  DASHBOARD: "1100101",
  INVOICE_LIST: "1100201",
  INVOICE_GENERATOR_CONVERSATION: "1100301",
  INVOICE_GENERATOR_FORM: "1100302",
  INVOICE_PREVIEW: "1100401",
} as const;

// lib/exporters/index.ts —— 导出器策略接口
export interface InvoiceExporter {
  readonly format: "pdf" | "word" | "excel";
  export(invoice: Invoice): Promise<Blob>;
}

// stores/useInvoiceDraftStore.ts —— 对话/表单共享状态契约
export interface InvoiceDraftState {
  mode: "conversation" | "form";
  draft: Partial<Invoice>;
  conversationStep: number;
  setMode: (mode: "conversation" | "form") => void;
  patchDraft: (patch: Partial<Invoice>) => void;
  resetDraft: () => void;
}
```

## 设计风格：Royal Editorial（宝蓝 · 渐变 · 黑白）

以宝蓝（Royal Blue）为主色，搭配宝蓝渐变（深宝蓝→标准宝蓝→浅宝蓝），底色以纯白/柔白为主，文本采用近黑提升可读性与正式感。衬线字体承担标题角色赋予票据编辑杂志般的质感；关键数字、CTA 按钮、激活状态以宝蓝渐变呈现高光时刻。整体去除花哨装饰，追求金融科技的克制与精致。动效保持轻盈——页面进场 staggered reveal、渐变按钮 hover 时发生角度偏移、数字滚动到位、聚焦态边框从灰渐变为宝蓝。

### Color System（宝蓝 · 渐变 · 黑白）

- **Primary（宝蓝系）**：
    - `#1E3A8A` Royal Deep（品牌主色 / Logo / 关键标题点缀）
    - `#2563EB` Royal Blue（CTA 主按钮 / 激活态 / 链接）
    - `#60A5FA` Royal Light（标签、悬停次级、图表点缀）
- **Gradient（宝蓝渐变）**：
    - 主渐变：`linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #60A5FA 100%)`
    - 文字渐变：同上，应用于 Hero 标题与 Grand Total 数字（`background-clip: text`）
    - 背景辉光：`radial-gradient(circle at 20% 10%, rgba(37,99,235,0.12), transparent 60%)` 用于页面左上角微氛围
- **Background（白系）**：
    - `#FFFFFF` Pure White（主底）
    - `#F8FAFC` Soft White（卡片/分区柔底）
    - `#EEF2FF` Blue Tint（被选中卡片/提示背景，极淡宝蓝）
- **Text（黑系）**：
    - `#0A0A0A` Ink Black（一级正文/标题）
    - `#1F2937` Ink Gray（次级文本）
    - `#6B7280` Muted（占位 / 辅助说明）
- **Functional**：
    - `#16A34A` Paid Green / `#DC2626` Overdue Red / `#F59E0B` Pending Amber / `#2563EB` Info Blue
- **Borders & Shadows**：
    - 细线 `#E5E7EB`；聚焦边框 `#2563EB`
    - 卡片阴影：`0 1px 2px rgba(10,10,10,0.04), 0 8px 24px rgba(30,58,138,0.06)`
    - CTA 渐变按钮阴影：`0 8px 20px rgba(37,99,235,0.28)`

> 所有色值统一在 `app/globals.css` 与 `tailwind.config.ts` 以 CSS 变量 `--ibi-color-primary-*` / `--ibi-gradient-primary` / `--ibi-color-bg-*` / `--ibi-color-ink-*` 定义；严禁在组件内硬编码十六进制色值。

## 核心页面规划（5 屏）

### 1. Dashboard（首页，pageId=1100101）

- **Top Nav**：左 Logo（Serif 字标"IBetter"，首字母 I 用宝蓝渐变上色）+ 中导航（Dashboard / Invoices / Clients）+ 右 CTA "New Invoice"（宝蓝渐变按钮，带阴影）
- **Hero Block**：巨型衬线标题"Invoices, refined."关键词以宝蓝渐变 `background-clip: text` 呈现；副标 Sans 中性灰；右上角当月统计数字（金额 + 张数）以 Tabular Nums 展示，带滚动计数动画，金额数字应用宝蓝渐变
- **Recent Invoices**：杂志栏目式 3 栏卡片，白底 + 细灰线分隔、编号 "No. 001" 衬线黑字；悬停时卡片底部浮现宝蓝细线
- **Quick Actions**：四宫格入口（New / Templates / Clients / Export History），图标描边宝蓝，悬停时下划线从左滑出
- **Bottom Footer**：细灰线 + 版权 Serif 黑字

### 2. Invoices 列表页（pageId=1100201）

- **Top Nav**（沿用）
- **Page Header**：大标题"Invoices"+ 搜索条 + 状态筛选 Chips + 视图切换（Table/Card）
- **Data Table**：等宽 tabular nums 金额列、状态徽章（宝蓝 Info / 绿 Paid / 红 Overdue / 琥珀 Pending / 灰 Draft）、行悬停时左侧出现 2px 宝蓝竖线高亮
- **Pagination**：罗马数字风格页码 · I · II · III ·，当前页号应用宝蓝渐变

### 3. InvoiceGenerator · 对话模式（pageId=1100301）

- **Top Nav + 进度条**：顶部 2px 进度线，已完成段应用宝蓝渐变，未完成段 `#E5E7EB`
- **左 55%：Conversation Canvas**：当前问题卡片居中，衬线黑字问句 + Sans 输入框；历史消息以浅宝蓝底气泡（`#EEF2FF`）下沉，点击可回溯；右下角"Switch to Form"细链接（宝蓝下划线）
- **右 45%：Live Preview**：纸张白底 + 深阴影浮起，随输入实时填充，未填字段显示浅灰占位；票据顶部签名色条为宝蓝渐变
- **Footer Toolbar**：上一步（幽灵按钮）/ 跳过（文字链接）/ 下一步（宝蓝渐变主按钮，带发光阴影）

### 4. InvoiceGenerator · 表单模式（pageId=1100302）

- 左侧四个分区卡片（Seller / Buyer / Line Items / Summary），每个卡片白底 + 细灰线 + 衬线小标（激活时左侧 3px 宝蓝竖线）+ 字段网格
- 右侧预览同对话模式
- **LineItems 表格**：可增删行，SST 下拉（0% / 6% / 8%），自动小计，Grand Total 以超大衬线数字 + 宝蓝渐变 `background-clip: text` 呈现

### 5. Invoice Preview & Export（pageId=1100401）

- 全屏纸张预览（白底），画布居中带戏剧性阴影 + 左上角宝蓝渐变色带装饰
- 右侧工具栏：Download PDF（宝蓝渐变主按钮）/ Word · Coming Soon（灰）/ Excel · Coming Soon（灰）/ Send / Duplicate
- 顶部面包屑 Serif 黑字，当前页面名应用宝蓝色

## 响应式

- Desktop ≥1280px：双栏布局
- Tablet 768–1279：双栏可堆叠，预览进入 Drawer
- Mobile <768：单栏，对话模式优先，预览为底部抽屉（本轮 Desktop 优先）

## 微交互

- 页面进场：标题 fadeUp 400ms ease-out，子内容 staggered delay 60ms
- 数字更新：tabular-nums + CSS counter 动画；金额数字宝蓝渐变随更新轻微流动（`background-position` 过渡）
- 按钮：渐变按钮 hover 时渐变角度由 135deg → 120deg + 阴影加强；幽灵按钮悬停下划线左滑
- 输入框：聚焦时边框由 `#E5E7EB` 渐变为 `#2563EB`，底部出现宝蓝渐变 2px 下划线，无生硬跳变
- 链接 / 导航激活：下划线为 2px 宝蓝渐变，从左滑入

## Agent Extensions

### Skill

- **frontend-design**
- Purpose: 在所有 UI 相关文件（`app/layout.tsx`、`app/page.tsx`、InvoiceGenerator 五件套、公共组件、Tailwind 主题）中贯彻 Royal Editorial 美学——衬线显示字体、白底黑字 + 宝蓝主色 + 宝蓝渐变高光、非对称留白、克制动效，避免泛 AI 风
- Expected outcome: 产出视觉上明显区别于常见 AI 模板的高质感界面，字体/宝蓝渐变/动效/布局各维度均体现大厂级打磨细节

---

## 未来阶段规划（本轮不做，沉淀到 `progress/` 目录）

为了避免需求丢失、保持当前 MVP 边界清晰，所有**非本轮**需求会在项目根新建 `progress/` 文档中心，按阶段拆分、逐项跟踪：

```
IBetter/
└── progress/
    ├── README.md                  # [NEW] 路线图总览、阶段划分、状态说明
    ├── phase-2-export-formats.md  # [NEW] 二期：Word / Excel 导出完整实现
    ├── phase-3-database.md        # [NEW] 三期：PostgreSQL 正式接入 + Prisma Migration
    ├── phase-4-auth-multitenant.md# [NEW] 四期：认证、多用户、团队协作
    ├── phase-5-lhdn-einvoice.md   # [NEW] 五期：马来西亚 LHDN e-Invoice 合规对接
    ├── phase-6-mobile-responsive.md # [NEW] 六期：Tablet / Mobile 完整适配
    ├── phase-7-ai-enhancements.md # [NEW] 七期：AI 智能填充、语义识别、自然语言录入
    ├── phase-8-analytics-dashboard.md # [NEW] 八期：数据面板、报表、财务洞察
    └── backlog.md                 # [NEW] 未排期想法池 / 用户反馈收集
```

### 各阶段核心内容摘要

#### Phase 2 · 导出格式补齐（Word / Excel）

- 集成 `docx` 实现 Word 导出器 `wordExporter.ts`，替换 `NotImplemented` 占位
- 集成 `exceljs` 实现 Excel 导出器，支持公式保留（Subtotal/SST/Grand Total 可编辑）
- 导出工具栏解除灰态，接入统一策略工厂
- 新增批量导出（列表页勾选 → zip 打包）

#### Phase 3 · 数据库正式接入

- 配置 Vercel Postgres / Neon / Supabase 之一，填入 `DATABASE_URL`
- 执行首轮 `prisma migrate dev`，移除 `lib/db/mock.ts` 的降级逻辑
- API Route 全量走 Prisma；添加分页索引与全文搜索（Client Name / Invoice No.）
- 引入 `@vercel/postgres` 或 Prisma Accelerate 优化冷启动

#### Phase 4 · 认证与多租户

- 接入 NextAuth.js（Email Magic Link + Google OAuth）
- Prisma Schema 扩展 `User` / `Organization` / `Membership` 模型
- 所有 API 加 `session` 校验 + 行级权限（invoice.userId === session.userId）
- 团队协作：邀请成员、角色（Owner/Editor/Viewer）

#### Phase 5 · LHDN e-Invoice 合规

- 调研 MyInvois API（LHDN 官方）并对接沙箱
- Schema 增加 e-Invoice 字段（UUID、ClassificationCode、TaxExemption Reason 等）
- 新增 "Submit to LHDN" 按钮，返回官方 QR Code 嵌入 PDF
- 状态机：Draft → Validated → Submitted → Approved / Rejected

#### Phase 6 · 响应式完整适配

- Tablet（768–1279px）：InvoicePreview 转入 Drawer，对话/表单两栏可堆叠
- Mobile（<768px）：单栏对话模式，PDF 预览底部抽屉，手势左右切换步骤
- 触控优化：按钮最小 44×44，输入键盘类型适配

#### Phase 7 · AI 智能增强

- 自然语言录入：用户粘贴邮件/微信对话 → LLM 抽取 Invoice 字段自动填充
- 客户去重与自动补全：基于历史数据给出 Top-3 建议
- 智能 SST 分类：按商品描述自动建议税率
- OCR：上传纸质票据照片 → 字段抽取

#### Phase 8 · 数据面板与洞察

- 月/季/年营收曲线（recharts）
- 客户 TOP10、应收账款账龄分析、逾期预警
- 现金流预测
- 导出财务月报（PDF）

#### Backlog · 待排期（收集池）

- 发票模板商店（多种版式）
- 多币种（USD / SGD / CNY）+ 实时汇率
- Webhook：发票状态变更推送到钉钉/飞书/Slack
- 邮件发送发票（Resend / SendGrid）
- 签名（DocuSign 集成）
- 审计日志 / 版本历史
- 打印友好模式 + A5/A4/Letter 多纸张
- i18n：中 / 英 / 马来文

### 文档格式约定（每份 phase-*.md）

```markdown
# Phase N · 标题
- **Status**: Planned / In Progress / Done
- **Target Release**: vX.Y
- **Depends On**: Phase N-1 具体产出

## 目标
## 用户故事
## 技术方案（关键改动 / 新增依赖）
## 影响范围（受影响的文件 / 模块）
## 验收标准
## 风险与缓解
```

> 本轮执行脚手架（Phase 1 MVP）时会**创建完整的 `progress/` 目录与上述 9 份文档**，内容以骨架形式落地，确保后续启动时可以直接认领。