// src/store/authModal.store.ts

import { create } from "zustand";

interface AuthModalStore {
    isLoginOpen: boolean;
    isSignupOpen: boolean;

    openLogin: () => void;
    closeLogin: () => void;

    openSignup: () => void;
    closeSignup: () => void;

    closeAll: () => void;
}

export type UserRole = "USER" | "ADMIN";

interface AuthStore {
    token: string | null;
    role: UserRole | null;
    user: unknown | null;
    setAuth: (token: string, role: UserRole) => void;

    logout: () => void;
}

const getStoredRole = (): UserRole | null => {
    try {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
            return null;
        }

        const user = JSON.parse(storedUser);

        return user?.role ?? null;
    } catch {
        return null;
    }
};

const getStoredUser = () => {
    try {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
            return null;
        }

        const user = JSON.parse(storedUser);

        return user ?? null;
    } catch {
        return null;
    }
};

export const useAuthStore = create<AuthStore>((set) => ({
    token: localStorage.getItem("token"),
    role: getStoredRole(),
    user: getStoredUser(),

    setAuth: (token, role) =>
        set({
            token,
            role,
        }),

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");

        set({
            token: null,
            role: null,
        });
    },
}));

export const useAuthModalStore = create<AuthModalStore>((set) => ({
    isLoginOpen: false,
    isSignupOpen: false,

    openLogin: () =>
        set({
            isLoginOpen: true,
            isSignupOpen: false,
        }),

    closeLogin: () =>
        set({
            isLoginOpen: false,
        }),

    openSignup: () =>
        set({
            isSignupOpen: true,
            isLoginOpen: false,
        }),

    closeSignup: () =>
        set({
            isSignupOpen: false,
        }),

    closeAll: () =>
        set({
            isLoginOpen: false,
            isSignupOpen: false,
        }),
}));
