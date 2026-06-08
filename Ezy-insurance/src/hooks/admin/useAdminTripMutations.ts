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