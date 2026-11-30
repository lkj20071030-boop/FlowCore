import {
  AlertTriangle,
  LayoutDashboard,
  ListChecks,
  Settings,
  UploadCloud,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ROUTES } from '@/app/router/routes'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  description: string
}

export interface NavSection {
  title: string
  items: NavItem[]
}

/** 侧边导航唯一来源：与路由常量保持一致 */
export const navSections: NavSection[] = [
  {
    title: '核验工作台',
    items: [
      {
        label: '经营总览',
        to: ROUTES.dashboard,
        icon: LayoutDashboard,
        description: '可追回金额与风险指标概览',
      },
      {
        label: '文件导入',
        to: ROUTES.verification.upload,
        icon: UploadCloud,
        description: '上传合同费率与物流账单',
      },
      {
        label: '核验任务',
        to: ROUTES.verification.tasks,
        icon: ListChecks,
        description: '查看核验进度与结果',
      },
      {
        label: '异常中心',
        to: ROUTES.exceptions.root,
        icon: AlertTriangle,
        description: '跨任务异常与人工确认',
      },
    ],
  },
  {
    title: '系统',
    items: [
      {
        label: '设置',
        to: ROUTES.settings,
        icon: Settings,
        description: '主题与企业信息',
      },
    ],
  },
]
