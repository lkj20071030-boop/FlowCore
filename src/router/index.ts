import { createRouter, createWebHashHistory } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import AppShell from '@/layouts/AppShell.vue'
import { ROUTES } from './routes'

/**
 * 使用 Hash 路由：GitHub Pages 等静态托管无需配置 404 回退。
 * 页面全部懒加载，按模块拆分 chunk。
 */
export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: ROUTES.login,
      component: AuthLayout,
      children: [
        {
          path: '',
          name: 'login',
          component: () => import('@/features/auth/pages/LoginPage.vue'),
        },
      ],
    },
    {
      path: ROUTES.root,
      component: AppShell,
      children: [
        { path: '', redirect: ROUTES.dashboard },
        {
          path: ROUTES.dashboard.replace(/^\//, ''),
          name: 'dashboard',
          component: () => import('@/features/dashboard/pages/DashboardPage.vue'),
        },
        {
          path: ROUTES.verification.root.replace(/^\//, ''),
          redirect: ROUTES.verification.upload,
        },
        {
          path: ROUTES.verification.upload.replace(/^\//, ''),
          name: 'verification-upload',
          component: () => import('@/features/verification/pages/UploadPage.vue'),
        },
        {
          path: ROUTES.verification.tasks.replace(/^\//, ''),
          name: 'verification-tasks',
          component: () => import('@/features/verification/pages/TaskListPage.vue'),
        },
        {
          path: ROUTES.verification.taskDetailPattern.replace(/^\//, ''),
          name: 'verification-task-detail',
          component: () => import('@/features/verification/pages/TaskResultPage.vue'),
        },
        {
          path: ROUTES.exceptions.root.replace(/^\//, ''),
          name: 'exceptions',
          component: () => import('@/features/exceptions/pages/ExceptionListPage.vue'),
        },
        {
          path: ROUTES.exceptions.detailPattern.replace(/^\//, ''),
          name: 'exception-detail',
          component: () => import('@/features/exceptions/pages/ExceptionDetailPage.vue'),
        },
        {
          path: ROUTES.reports.detailPattern.replace(/^\//, ''),
          name: 'report-detail',
          component: () => import('@/features/reports/pages/ReportPage.vue'),
        },
        {
          path: ROUTES.settings.replace(/^\//, ''),
          name: 'settings',
          component: () => import('@/features/settings/pages/SettingsPage.vue'),
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/views/NotFoundPage.vue'),
        },
      ],
    },
  ],
})

router.afterEach((to) => {
  const titles: Record<string, string> = {
    login: '登录',
    dashboard: '经营总览',
    'verification-upload': '文件导入',
    'verification-tasks': '核验任务',
    'verification-task-detail': '核验任务详情',
    exceptions: '异常中心',
    'exception-detail': '异常详情',
    'report-detail': '核验报告',
    settings: '设置',
  }
  const label = typeof to.name === 'string' ? titles[to.name] : undefined
  document.title = label ? `${label} · FlowCore` : 'FlowCore · 外贸成本核验与资金风控平台'
})
