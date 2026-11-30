import { Loader2 } from 'lucide-react'
import * as React from 'react'
import { createBrowserRouter, createHashRouter, Navigate } from 'react-router-dom'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { AuthLayout } from '@/layouts/AuthLayout'
import { AppShell } from '@/layouts/AppShell'
import { ROUTES } from './routes'

/**
 * 路由级懒加载：页面按模块拆分为独立 chunk，避免首屏加载全部业务代码
 * 说明：各页面使用具名导出，因此通过 then 转换为 default 供 React.lazy 使用
 */
const LoginPage = React.lazy(() =>
  import('@/features/auth/pages/LoginPage').then((module) => ({ default: module.LoginPage })),
)
const DashboardPage = React.lazy(() =>
  import('@/features/dashboard/pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
)
const UploadPage = React.lazy(() =>
  import('@/features/verification/pages/UploadPage').then((module) => ({
    default: module.UploadPage,
  })),
)
const TaskListPage = React.lazy(() =>
  import('@/features/verification/pages/TaskListPage').then((module) => ({
    default: module.TaskListPage,
  })),
)
const TaskResultPage = React.lazy(() =>
  import('@/features/verification/pages/TaskResultPage').then((module) => ({
    default: module.TaskResultPage,
  })),
)
const ExceptionListPage = React.lazy(() =>
  import('@/features/exceptions/pages/ExceptionListPage').then((module) => ({
    default: module.ExceptionListPage,
  })),
)
const ExceptionDetailPage = React.lazy(() =>
  import('@/features/exceptions/pages/ExceptionDetailPage').then((module) => ({
    default: module.ExceptionDetailPage,
  })),
)
const ReportPage = React.lazy(() =>
  import('@/features/reports/pages/ReportPage').then((module) => ({
    default: module.ReportPage,
  })),
)
const SettingsPage = React.lazy(() =>
  import('@/features/settings/pages/SettingsPage').then((module) => ({
    default: module.SettingsPage,
  })),
)

/** 页面模块加载中的占位 */
function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin text-primary" />
      页面加载中…
    </div>
  )
}

function withSuspense(element: React.ReactNode) {
  return <React.Suspense fallback={<PageFallback />}>{element}</React.Suspense>
}

// GitHub Pages has no SPA rewrite; hash routes also survive page refresh.
const createRouter =
  import.meta.env.PROD && import.meta.env.BASE_URL !== '/'
    ? createHashRouter
    : createBrowserRouter

export const router = createRouter([
  {
    element: <AuthLayout />,
    children: [{ path: ROUTES.login, element: withSuspense(<LoginPage />) }],
  },
  {
    path: ROUTES.root,
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to={ROUTES.dashboard} replace /> },
      { path: ROUTES.dashboard, element: withSuspense(<DashboardPage />) },
      {
        path: ROUTES.verification.root,
        element: <Navigate to={ROUTES.verification.upload} replace />,
      },
      { path: ROUTES.verification.upload, element: withSuspense(<UploadPage />) },
      { path: ROUTES.verification.tasks, element: withSuspense(<TaskListPage />) },
      {
        path: ROUTES.verification.taskDetailPattern,
        element: withSuspense(<TaskResultPage />),
      },
      { path: ROUTES.exceptions.root, element: withSuspense(<ExceptionListPage />) },
      { path: ROUTES.exceptions.detailPattern, element: withSuspense(<ExceptionDetailPage />) },
      { path: ROUTES.reports.detailPattern, element: withSuspense(<ReportPage />) },
      { path: ROUTES.settings, element: withSuspense(<SettingsPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
