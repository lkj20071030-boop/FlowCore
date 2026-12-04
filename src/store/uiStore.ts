import { defineStore } from 'pinia'

const UI_STORAGE_KEY = 'flowcore-ui'
const THEME_STORAGE_KEY = 'flowcore-theme'

interface PersistedUi {
  theme: ThemeMode
  sidebarCollapsed: boolean
}

function readPersisted(): PersistedUi {
  const fallback: PersistedUi = { theme: 'system', sidebarCollapsed: false }
  try {
    const raw = localStorage.getItem(UI_STORAGE_KEY)
    const theme = (localStorage.getItem(THEME_STORAGE_KEY) ?? 'system') as ThemeMode
    if (!raw) return { ...fallback, theme }
    const parsed = JSON.parse(raw) as Partial<PersistedUi>
    return {
      theme: parsed.theme ?? theme,
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
    }
  } catch {
    return fallback
  }
}

function persist(state: PersistedUi): void {
  try {
    localStorage.setItem(
      UI_STORAGE_KEY,
      JSON.stringify({ theme: state.theme, sidebarCollapsed: state.sidebarCollapsed }),
    )
    localStorage.setItem(THEME_STORAGE_KEY, state.theme)
  } catch {
    /* 忽略隐私模式下的存储异常 */
  }
}

/** UI 状态：主题、侧栏折叠与移动端抽屉（服务端数据禁止放入） */
export const useUiStore = defineStore('ui', {
  state: () => ({
    ...readPersisted(),
    mobileNavOpen: false,
  }),
  actions: {
    setTheme(theme: ThemeMode) {
      this.theme = theme
      persist(this)
    },
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
      persist(this)
    },
    setMobileNavOpen(open: boolean) {
      this.mobileNavOpen = open
    },
  },
})
