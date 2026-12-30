<div align="center">

<!-- Header Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=12,18,24&height=220&section=header&text=Rows%20in%20Motion&fontSize=62&fontColor=F8FAFC&animation=fadeIn&desc=Learn%20SQL%20by%20watching%20your%20query%20run&descSize=18&descAlignY=72&descAlign=50" width="100%" alt="Rows in Motion Banner"/>

[![Developer Portfolio](https://img.shields.io/badge/Developed%20by-PranayaKD-111111?style=for-the-badge&logo=googlechrome&logoColor=white)](https://pranayakd.in/)
[![GitHub Repo](https://img.shields.io/badge/Source_Code-PranayaKD%2FRows--in--Motion-111111?style=for-the-badge&logo=github&logoColor=white)](https://github.com/PranayaKD/Rows-in-Motion)
[![React](https://img.shields.io/badge/React-19-2447D8?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tests](https://img.shields.io/badge/Vitest-13%2F13_Passing_%E2%9C%94-137A5A?style=for-the-badge&logo=vitest&logoColor=white)](https://github.com/PranayaKD/Rows-in-Motion)

<br/>

**An interactive MySQL 8.x learning workbench built with React, TypeScript, CodeMirror 6, and Vite.**  
Learn SQL from zero to advanced through a structured 26-module syllabus, a schema-aware MySQL editor, plain-English error help, and a step-by-step logical execution visualiser.

[Highlights](#-core-engineering-highlights) • [Architecture](#-logical-execution-flow) • [Tech Stack](#-complete-tech-stack) • [Syllabus](#-syllabus-overview) • [Local Setup](#-local-setup)

</div>

---

## ⚡ Core Engineering Highlights

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ROWS IN MOTION ARCHITECTURE                          │
├───────────────────────┬──────────────────────────┬──────────────────────────┤
│     Syllabus Rail     │     Query Visualiser     │       MySQL Editor       │
│  11 Levels            │  FROM > JOIN > WHERE     │  CodeMirror 6 (MySQL)    │
│  26 Modules           │  GROUP BY > HAVING       │  Ctrl+Enter / Selection  │
│  Schema & History     │  SELECT > DISTINCT >     │  Plain-English Errors    │
│                       │  ORDER BY > LIMIT        │  Multi-Statement Split   │
└───────────────────────┴──────────────────────────┴──────────────────────────┘
```

- **Structured 26-Module Curriculum**: Organized across 11 levels from database fundamentals and SQL clauses to window functions, CTEs, transactions, indexing, and interview preparation.
- **Logical Execution Visualiser**: Breaks a single `SELECT` query into MySQL's real logical execution order with clickable stage pills, play/pause/step controls, and `0.5x` / `1x` / `2x` playback speed.
- **CodeMirror 6 MySQL Editor**: Syntax highlighting, schema-aware autocomplete, `Ctrl+Enter` / `Cmd+Enter` execution, selection-only runs, and quote/comment-aware multi-statement splitting.
- **Plain-English MySQL Error Helper**: Translates common error codes and messages (`1064`, unknown column, missing table, `ONLY_FULL_GROUP_BY`, FK violations, duplicate entries, check constraints) into clear explanations and next steps.
- **Flat, Accessible UI**: High-contrast light (`#F7F9FC` / `#14213D` / `#2447D8`) and matching dark themes, `IBM Plex Sans` and `IBM Plex Mono`, visible focus rings, `prefers-reduced-motion` support, and responsive mobile tabs (`Lesson`, `Query`, `Visual`).
- **Centralized Branding**: Single config source at `src/config/appConfig.ts` (`Rows in Motion`).

---

## 🏗️ Logical Execution Flow

```mermaid
flowchart LR
  FROM["FROM"] --> JOIN["JOIN"]
  JOIN --> WHERE["WHERE"]
  WHERE --> GROUP["GROUP BY"]
  GROUP --> HAVING["HAVING"]
  HAVING --> SELECT["SELECT"]
  SELECT --> DISTINCT["DISTINCT"]
  DISTINCT --> ORDER["ORDER BY"]
  ORDER --> LIMIT["LIMIT"]
```

---

## 🛠️ Complete Tech Stack

| Domain | Technology / Library | Role in Rows in Motion |
| :--- | :--- | :--- |
| **UI Framework** | **React 19** + **TypeScript 5.7** | Component architecture and strict type safety |
| **Build Tool** | **Vite 6** | Fast dev server, COOP/COEP headers, chunk splitting |
| **SQL Editor** | **CodeMirror 6** (`@codemirror/lang-sql`) | MySQL dialect highlighting, autocomplete, keymaps |
| **State Management** | **Zustand 5** | Query state, history (`localStorage`), schema snapshot |
| **Icons** | **lucide-react** | Minimal crisp UI icons |
| **Testing** | **Vitest 3** | Unit tests for SQL splitter, error helper, visualiser, result checker |
| **Typography** | **IBM Plex Sans** & **IBM Plex Mono** | Readable prose and aligned SQL/table cells |
| **Hosting** | **Vercel** | Static hosting with `COOP`/`COEP` headers (`vercel.json`) |

---

## 📚 Syllabus Overview

| Level | Title | Modules |
| :---: | :--- | :--- |
| 1 | SQL Fundamentals | M1–M5: Intro, DB/Table Ops, Data Types, Commands, DML |
| 2 | Core SQL Querying | M6–M8: SELECT & Operators, SQL Clauses, SQL Functions |
| 3 | Intermediate SQL | M9–M12: Constraints & Keys, Joins, Subqueries, Set Operations |
| 4 | Advanced SQL Querying | M13–M15: CTEs, Window Functions, Advanced Data Transformation |
| 5 | Database Design and Architecture | M16: Design & Normalization |
| 6 | Transactions and Concurrency | M17: Transaction Management |
| 7 | Indexing and Query Optimization | M18: Indexes & Performance Tuning |
| 8 | Advanced Database Objects | M19: Views, Stored Programs & Triggers |
| 9 | Security & Administration | M20: Security & DBA |
| 10 | Specialized & Professional SQL | M21–M24: Advanced MySQL, Internals, Replication/Scaling, App Integration |
| 11 | Practical SQL & Interviews | M25–M26: Problem-Solving Patterns, Interview Theory |

---

## 💻 Local Setup

```bash
git clone https://github.com/PranayaKD/Rows-in-Motion.git
cd Rows-in-Motion
npm install
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with COOP/COEP headers |
| `npm test` | Run Vitest unit test suite (`13/13` passing) |
| `npm run build` | Type-check (`tsc`) and build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally with COOP/COEP headers |

---

## 🚀 Deployment (Vercel)

1. Import `PranayaKD/Rows-in-Motion` into Vercel.
2. Framework preset: **Vite**, Build command: `npm run build`, Output directory: `dist`.
3. `vercel.json` is preconfigured with `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` for WebAssembly `SharedArrayBuffer` support.

---

<div align="center">

Built by [PranayaKD](https://pranayakd.in/) · Repository: [PranayaKD/Rows-in-Motion](https://github.com/PranayaKD/Rows-in-Motion)

</div>
