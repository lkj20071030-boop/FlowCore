# AGENTS.md · FlowCore 前端协作规范

> 面向国内中小型外贸企业的**成本核验与资金风控 SaaS**。核心目标不是展示 AI 技术，而是通过完整业务流程展示企业降本价值。
> 本文件是所有 Agent 的唯一协作依据；修改需架构负责人确认。

## 1. 技术栈（不得擅自变更）

Vue 3 · TypeScript · Vite · Tailwind CSS v3.4 · 自有 Vue UI 组件 · vue-router v4（Hash 路由）
Pinia（仅 UI 状态）· TanStack Vue Query（服务端数据）· axios · MSW v3 · lucide-vue-next · vue-sonner
当前工程位于仓库根目录；React 历史版本通过 Git 历史查看。部署只发布 Vite 构建后的 `dist/` 内容。
**已明确不做**：ECharts（改为自研 SVG 图表）· 真实鉴权 · PDF 导出 · 历史报告管理 · 通用 AI 工作台 · 核验规则引擎

## 2. 目录职责

| 目录 | 职责 | 归属 |
|---|---|---|
| `src/main.ts`、`src/App.vue`、`src/router/**` | 应用装配、插件、路由 | 受保护 |
| `src/layouts/**` | AppShell / AuthLayout | 受保护 |
| `src/components/ui/**` | Vue 基础组件 | **受保护** |
| `src/components/common/**` | 业务无关公共组件 | **受保护** |
| `src/components/charts/**` | 自研 SVG 图表 | **受保护** |
| `src/api/contracts/**` | 接口类型唯一事实来源 | **受保护** |
| `src/api/**`（其余） | axios 实例、端点、QueryClient | 受保护 |
| `src/store/**` | Pinia，仅 UI 状态 | 受保护 |
| `src/mocks/**` | MSW handlers 与种子数据 | 受保护 |
| `src/lib/**` `src/config/**` `src/styles/**` `src/types/**` | 工具、导航、样式、类型 | 受保护 |
| `src/features/**` | 业务模块（页面 + 局部 hooks） | 按模块分配 |

**受保护** = 改动前必须获得架构负责人确认。

## 3. 分层依赖（单向，禁止反向）

```
main / router → layouts → features → components/common + components/ui
                              ↓
                api(contracts) · store · lib · mocks
```
禁止：`components/**` 反向依赖 `features/**`；`lib/**` 依赖 `features/**`。

## 4. 硬性编码规则

1. 禁止 `any`，禁止 `@ts-ignore`。
2. **数据获取必须经 TanStack Query**；组件内禁止直接调用 axios。
3. **服务端数据不得放入 Pinia**；UI 状态才放入 `useUiStore` / `useCompanyStore`。
4. **Mock 必须走 MSW handler**，禁止在组件内硬编码假数据。
5. **禁止硬编码色值**，一律使用设计 token（`hsl(var(--*))`）与 `.glass*` 工具类。
6. 后端未确认的契约一律标注 `TODO-BACKEND`，**不得猜测后直接实现**。
7. 所有页面必须具备 **loading / empty / error** 三态。
8. 模拟数据必须明确标识（响应头 `x-mock` + UI「演示数据」角标）。

## 5. 设计规范

- 冷色调，主色 `hsl(199 89% 48%)`，青绿强调 `hsl(189 94% 43%)`。
- 毛玻璃三级：`.glass`（基底）/ `.glass-card` / `.glass-panel`，用法 `class="glass glass-card"`；**仅用于容器与卡片**，禁止用于表格单元格与正文。
- 深浅主题：`class` 策略挂 `<html>`，由 `App.vue` 统一切换，localStorage key `flowcore-theme`。
- 响应式：`<768` 移动（侧栏→抽屉）、`768–1024` 平板（侧栏折叠）、`>1024` 桌面。
- 金额统一使用 `formatCurrency` + `tabular` 类，保证数字对齐。

## 6. 业务闭环（必须优先跑通）

```
文件导入(/verification/upload) → 智能核验(任务列表) → 异常发现(/verification/tasks/:taskId)
→ 证据溯源 → 人工确认 → 成果报告(/reports/:taskId)
```

## 7. Agent 文件操作边界

| Agent | 可写目录 | 只读依赖 | 硬性禁止 |
|---|---|---|---|
| 主 Agent（架构负责人） | 根配置、`src/main.ts`、`src/App.vue`、`src/router`、`src/views`、`src/layouts`、`src/components`、`src/api`、`src/store`、`src/mocks`、`src/lib`、`src/config`、`src/styles`、`src/types`、`src/features/{auth,dashboard,reports,settings}` | — | 越出仓库根；推送/合并主分支 |
| `verification-frontend-dev` | `src/features/verification/**`、`src/features/exceptions/**` | `src/api/contracts/**`、`src/components/**`、`src/store/**`、`src/mocks/db.ts` | 改契约/路由/公共组件；新增第三方依赖；猜后端契约 |
| `frontend-qa-tester` | 只读 + 测试报告 | 全部 | 修改任何源码 |

## 8. 验收标准（每个模块提交前自检）

- [ ] `npm run typecheck` 通过
- [ ] `npm run build` 成功
- [ ] 无控制台报错
- [ ] loading / empty / error 三态齐全
- [ ] 浅色与深色主题下均可读
- [ ] 移动端（<768px）布局不溢出
- [ ] 未新增未确认的后端契约

## 9. 提交规范

- 分支：`feat-frontend-scaffold-*`；**未经确认禁止推送或合并 master**。
- 提交信息：`<type>(<scope>): <描述>`，type ∈ feat|fix|style|refactor|chore|docs。
- 每个模块完成即提交，便于跨会话/跨账号续接。
