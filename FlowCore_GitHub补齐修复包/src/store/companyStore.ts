import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CompanyProfile {
  id: string
  name: string
  creditCode: string
}

interface CompanyState {
  company: CompanyProfile
  setCompany: (company: CompanyProfile) => void
}

/** 演示用企业信息，非真实数据 */
const DEFAULT_COMPANY: CompanyProfile = {
  id: 'demo-company',
  name: '示例外贸有限公司（演示）',
  creditCode: '91310000DEMO0001X',
}

export const useCompanyStore = create<CompanyState>()(
  persist(
    (set) => ({
      company: DEFAULT_COMPANY,
      setCompany: (company) => set({ company }),
    }),
    { name: 'flowcore-company' },
  ),
)
