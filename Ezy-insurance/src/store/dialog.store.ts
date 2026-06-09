import { create } from "zustand";

interface DialogStore {
    isCreateTripOpen: boolean;
    isBuyPolicyOpen: boolean;

    openCreateTrip: () => void;
    closeCreateTrip: () => void;

    openBuyPolicy: () => void;
    closeBuyPolicy: () => void;

    closeAll: () => void;
}

export const useDialogStore =
    create<DialogStore>((set) => ({
        isCreateTripOpen: false,
        isBuyPolicyOpen: false,

        openCreateTrip: () =>
            set({
                isCreateTripOpen: true,
            }),

        closeCreateTrip: () =>
            set({
                isCreateTripOpen: false,
            }),

        openBuyPolicy: () =>
            set({
                isBuyPolicyOpen: true,
            }),

        closeBuyPolicy: () =>
            set({
                isBuyPolicyOpen: false,
            }),

        closeAll: () =>
            set({
                isCreateTripOpen: false,
                isBuyPolicyOpen: false,
            }),
    }));