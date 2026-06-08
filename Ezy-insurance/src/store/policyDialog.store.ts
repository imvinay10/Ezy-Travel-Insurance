import { create } from "zustand";
import type { Policy } from "../components/policies/policies.request";

type PolicyDialogMode = "create" | "edit";

interface PolicyDialogStore {
    isFormOpen: boolean;
    mode: PolicyDialogMode;
    editingPolicy: Policy | null;
    isDeactivateOpen: boolean;
    deactivatingPolicy: Policy | null;

    openCreatePolicy: () => void;
    openEditPolicy: (policy: Policy) => void;
    closePolicyForm: () => void;

    openDeactivatePolicy: (policy: Policy) => void;
    closeDeactivatePolicy: () => void;
}

export const usePolicyDialogStore = create<PolicyDialogStore>((set) => ({
    isFormOpen: false,
    mode: "create",
    editingPolicy: null,
    isDeactivateOpen: false,
    deactivatingPolicy: null,

    openCreatePolicy: () =>
        set({
            isFormOpen: true,
            mode: "create",
            editingPolicy: null,
        }),

    openEditPolicy: (policy) =>
        set({
            isFormOpen: true,
            mode: "edit",
            editingPolicy: policy,
        }),

    closePolicyForm: () =>
        set({
            isFormOpen: false,
            editingPolicy: null,
        }),

    openDeactivatePolicy: (policy) =>
        set({
            isDeactivateOpen: true,
            deactivatingPolicy: policy,
        }),

    closeDeactivatePolicy: () =>
        set({
            isDeactivateOpen: false,
            deactivatingPolicy: null,
        }),
}));
