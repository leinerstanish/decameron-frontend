import { create } from 'zustand'

export type FloatingMenuName = 'mobile' | 'user'

interface UiState {
  sidebarCollapsed: boolean
  activeMenu: FloatingMenuName | null
  toggleSidebar: () => void
  toggleMenu: (menu: FloatingMenuName) => void
  closeMenu: () => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed: false,
  activeMenu: null,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleMenu: (menu) => set((state) => ({ activeMenu: state.activeMenu === menu ? null : menu })),
  closeMenu: () => set({ activeMenu: null }),
}))
