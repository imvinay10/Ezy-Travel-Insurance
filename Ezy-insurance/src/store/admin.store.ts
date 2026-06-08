import { create } from "zustand";

interface AdminState {
    selectedSection: string;
    setSelectedSection: (section: string) => void;
    isSidebarOpen: boolean;
    toggleSidebar: () => void;
}

export const useAdminStore = create<AdminState>((set) => ({
    selectedSection: "dashboard",
    setSelectedSection: (section) => set({ selectedSection: section }),
    isSidebarOpen: false,
    toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
