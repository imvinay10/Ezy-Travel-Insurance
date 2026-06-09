import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminRequests } from "../../requests/admin/admin.requests";

export const useUpdateTripPaymentStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            amountStatus,
        }: {
            id: string;
            amountStatus: "PENDING" | "PAID" | "OVERDUE";
        }) => adminRequests.updateTripPaymentStatus(id, amountStatus),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-trips"] });
            queryClient.invalidateQueries({ queryKey: ["all-trips"] });
            queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
        },
    });
};

export const useApproveClaim = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            approvedAmount,
            adminNotes,
        }: {
            id: string;
            approvedAmount: number;
            adminNotes: string;
        }) => adminRequests.approveClaim(id, approvedAmount, adminNotes),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-claims"] });
        },
    });
};

export const useDenyClaim = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, rejectionReason }: { id: string; rejectionReason: string }) =>
            adminRequests.denyClaim(id, rejectionReason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-claims"] });
        },
    });
};