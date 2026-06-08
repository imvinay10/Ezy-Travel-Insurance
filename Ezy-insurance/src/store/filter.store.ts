import { create } from "zustand";

interface FilterState {
    search: string;
    role: string;
    status: string;
    setSearch: (value: string) => void;
    setRole: (value: string) => void;
    setStatus: (value: string) => void;
    reset: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
    search: "",
    role: "ALL",
    status: "ALL",
    setSearch: (search) => set({ search }),
    setRole: (role) => set({ role }),
    setStatus: (status) => set({ status }),
    reset: () => set({ search: "", role: "ALL", status: "ALL" }),
}));
