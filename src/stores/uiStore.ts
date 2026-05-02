import { create } from 'zustand';

interface UIState {
  sidebarCollapsed: boolean;
  activeModal: string | null;
  theme: 'dark' | 'light';
  aiChatOpen: boolean;
  aiChatFullScreen: boolean;
  chatTicker: string | null;
  chatKey: number;
  pendingMessage: string | null;
  toggleSidebar: () => void;
  openModal: (id: string) => void;
  closeModal: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleAiChat: (open?: boolean) => void;
  setAiChatFullScreen: (full: boolean) => void;
  setChatTicker: (ticker: string | null) => void;
  resetAiChat: () => void;
  setPendingMessage: (message: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  activeModal: null,
  theme: typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  aiChatOpen: false,
  aiChatFullScreen: false,
  chatTicker: null,
  chatKey: 0,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  openModal: (id) => set({ activeModal: id }),
  closeModal: () => set({ activeModal: null }),
  setTheme: (theme) => set({ theme }),
  toggleAiChat: (open) => set((s) => ({ aiChatOpen: open !== undefined ? open : !s.aiChatOpen })),
  setAiChatFullScreen: (full) => set({ aiChatFullScreen: full }),
  setChatTicker: (ticker) => set({ chatTicker: ticker }),
  resetAiChat: () => set((s) => ({ chatKey: s.chatKey + 1 })),
  pendingMessage: null,
  setPendingMessage: (message) => set({ pendingMessage: message }),
}));
