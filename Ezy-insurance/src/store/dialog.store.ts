import { create } from "zustand";

interface DialogStore {
    isCreateTripOpen: boolean;

    openCreateTrip: () => void;
    closeCreateTrip: () => void;

    closeAll: () => void;
}

export const useDialogStore =
    create<DialogStore>((set) => ({
        isCreateTripOpen: false,

        openCreateTrip: () =>
            set({
                isCreateTripOpen: true,
            }),

        closeCreateTrip: () =>
            set({
                isCreateTripOpen: false,
            }),

        closeAll: () =>
            set({
                isCreateTripOpen: false,
            }),
    }));