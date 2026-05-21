# AI Designote

一款拟物风格的设计灵感采集板 — 粘贴或拖入设计截图，AI 自动洞察设计术语。

![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

[功能特性](#功能特性) · [快速开始](#快速开始) · [技术栈](#技术栈) · [架构](#架构) · [配置说明](#配置说明)

![应用截图](docs/screenshot.png)

## 功能特性

- **AI 智能标注** — 上传设计截图后，通义千问视觉模型自动洞察并生成 5-10 个中文设计术语
- **拟物化笔记本 UI** — 仿真纸质纹理、活页环、和纸胶带、图钉、回形针等物理质感装饰
- **周视图导航** — 基于 ISO 周的翻页动画，3D 纸张翻转效果切换不同周
- **拍立得卡片** — 每张图片以拍立得风格呈现，随机分配固定装饰（胶带/图钉/回形针），布局稳定可复现
- **手写便签** — 可编辑的手写风格笔记区域，支持自由记录灵感
- **撕页日历** — 撕页风格的迷你日历，快速跳转到任意周

## 快速开始

### 环境要求

- [Node.js](https://nodejs.org) >= 20

### 安装步骤

1. **克隆仓库**

```bash
git clone https://github.com/cuddle-ai/ai-designote.git
cd ai-designote
```

2. **配置服务端环境变量**

```bash
cd server
cp .env.example .env
```

编辑 `server/.env`，填入真实配置：

```bash
DASHSCOPE_API_KEY=sk-your-dashscope-api-key
DASHSCOPE_VISION_MODEL=qwen3.6-plus
DASHSCOPE_PROMPT=
PORT=3011
```

> [!NOTE]
> `DASHSCOPE_API_KEY` 需要在[阿里云百炼平台](https://dashscope.console.aliyun.com/)申请，用于调用通义千问视觉模型。

3. **启动服务端**

```bash
cd server
npm install
npm run db:migrate
npm run dev
```

服务端运行在 `http://localhost:3011`。

4. **启动客户端**

```bash
cd client
npm install
npm run dev
```

客户端运行在 `http://localhost:5183`，API 请求自动代理到服务端。

## 技术栈

| 层级 | 技术 |
|:-----|:-----|
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 8 |
| CSS 框架 | Tailwind CSS 4 |
| 后端框架 | Express 5 + TypeScript (CommonJS) |
| 数据库 | SQLite + Drizzle ORM (better-sqlite3) |
| AI 服务 | 阿里云 DashScope API（通义千问 `qwen3.6-plus` 视觉模型） |
| 动画 | Framer Motion 12 + GSAP 3 |
| 网格布局 | @egjs/react-infinitegrid |

## 架构

```
client/               React 单页应用 (ESM)
  src/pages/          WeekView — 单页应用根视图，周导航 + 日历覆盖层
  src/components/     拟物化 UI 组件 (PolaroidCard, BinderRings, NotebookPage 等)
  src/hooks/          useWeek (数据获取), useImageUpload (上传+自动分析), useTerms
  src/lib/            api.ts (fetch 封装), weekUtils.ts (ISO 周计算), slotConfig.ts (3x3 网格布局)
server/               Express REST API (CommonJS)
  src/routes/         weeks.ts, images.ts, terms.ts
  src/db/schema.ts    Drizzle ORM 数据模型 (SQLite — weeks, images, terms 三张表)
  src/services/       vision.ts — DashScope AI 图像分析服务
shared/               前后端共享 TypeScript 类型定义
```

### 数据流

```
用户拖入图片 → POST /api/images/upload → Multer 保存到磁盘 → 插入 images 记录
    ↓
客户端自动触发 → POST /api/images/:id/analyze → Base64 编码 → DashScope API → 插入 terms 记录
    ↓
周导航切换 → GET /api/weeks/:year/:week → 自动创建周（如不存在）→ 返回含嵌套 images + terms 的周数据
```

### API 路由

| 方法 | 路径 | 说明 |
|:-----|:-----|:-----|
| GET | `/api/weeks/:year/:week` | 获取周数据（含图片和术语） |
| POST | `/api/weeks/:year/:week/note` | 更新周笔记 |
| POST | `/api/images/upload` | 上传图片 |
| POST | `/api/images/:id/analyze` | AI 分析图片生成术语 |
| DELETE | `/api/images/:id` | 删除图片 |
| DELETE | `/api/terms/:id` | 删除术语 |

## 配置说明

### 环境变量

| 变量 | 说明 | 默认值 |
|:-----|:-----|:-------|
| `DASHSCOPE_API_KEY` | 阿里云 DashScope API Key | — |
| `DASHSCOPE_VISION_MODEL` | DashScope 视觉模型名称 | `qwen3.6-plus` |
| `DASHSCOPE_PROMPT` | 图像分析提示词，留空则使用内置默认提示词 | 内置提示词 |
| `PORT` | 服务端端口 | `3011` |

### 路径别名

| 别名 | 指向 | 适用范围 |
|:-----|:-----|:---------|
| `@/` | `client/src/` | 客户端 |
| `@shared/` | `shared/` | 客户端 + 服务端 |

### 字体

项目使用 Google Fonts 加载三款字体：

- **Caveat** — 手写风格，用于笔记和标注
- **Playfair Display** — 衬线字体，用于周标题和页眉
- **Noto Sans SC** — 中文正文

### 配色

采用暖色调拟物化配色方案，通过 CSS 自定义属性管理：

- 画布底色：`#F5F0E6`
- 卡片表面：`#FAFAF7`
- 桌面纹理：`#D6D1C7`
- 强调色：棕色 `#8B7355` / 橙色 `#C49A6C` / 红色 `#C0392B`
