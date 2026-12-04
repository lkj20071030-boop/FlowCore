import { defineStore } from 'pinia'

export interface CompanyProfile {
  id: string
  name: string
  creditCode: string
}

const STORAGE_KEY = 'flowcore-company'

/** 演示用企业信息，非真实数据 */
const DEFAULT_COMPANY: CompanyProfile = {
  id: 'demo-company',
  name: '示例外贸有限公司（演示）',
  creditCode: '91310000DEMO0001X',
}

function readCompany(): CompanyProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_COMPANY
    return { ...DEFAULT_COMPANY, ...(JSON.parse(raw) as Partial<CompanyProfile>) }
  } catch {
    return DEFAULT_COMPANY
  }
}

export const useCompanyStore = defineStore('company', {
  state: () => ({
    company: readCompany(),
  }),
  actions: {
    setCompany(company: CompanyProfile) {
      this.company = company
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(company))
      } catch {
        /* 忽略存储异常 */
      }
    },
  },
})
