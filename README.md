# FlowCore

Vue 3 + TypeScript + Vite 的外贸成本核验与资金风控前端演示。
源码、依赖配置与构建入口统一位于仓库根目录。React 历史版本保留在 Git 历史中。

## 本地运行

需要 Node.js 20.19+，推荐 Node.js 24。

```bash
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

开发地址为 `http://localhost:5174/#/dashboard`。
生产预览地址为 `http://localhost:4173/FlowCore/#/dashboard`。

## GitHub Pages

1. 在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
2. 合并修复后，推送到 `main` 会运行 `.github/workflows/deploy.yml`，安装依赖、检查类型、构建并发布 **dist 内容**。
3. 访问 <https://lkj20071030-boop.github.io/FlowCore/#/dashboard>。

不要把源码 `index.html` 作为静态页面直接发布，也不要只上传外层项目文件夹。
Vite 会把 `/src/main.ts` 编译为带版本哈希的 JavaScript，并替换 `%BASE_URL%`。
当前 `.env.production` 的 `VITE_BASE=/FlowCore/` 用于资源与 Service Worker 路径；Hash 路由支持静态托管刷新。
部署到域名根路径时，先将 `VITE_BASE` 改为 `/`，再重新构建。

## 数据说明

默认开启 MSW 浏览器端演示数据，无需后端；上传文件不会真实解析，刷新页面后演示数据重置。
使用 HTTPS 或 localhost，并允许 Service Worker。真实接口接入前请保持 `VITE_ENABLE_MOCK=true`。
Mock 启动失败时页面会展示错误与重试按钮。

## 本次白屏原因

- Vue 配置已上传，但 `src/main.ts`、`App.vue`、页面、布局、样式、状态和 Mock 等 Vue 源码缺失；剩余源码为 React。
- Pages 直接发布了未经过 Vite 编译的源码 HTML，入口 `/src/main.ts` 无法加载。
- 仓库中旧 `dist` 使用 `/assets/` 根路径，与 `/FlowCore/` 部署子路径不匹配。

修复补齐完整 Vue 工程，由 Actions 从源码构建并发布。详细业务及接口约定见 `docs/`。
