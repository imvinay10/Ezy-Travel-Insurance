import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    adminRequests,
    type CreatePolicyPayload,
    type UpdatePolicyPayload,
} from "../../requests/admin/admin.requests";

const invalidatePolicyQueries = (
    queryClient: ReturnType<typeof useQueryClient>,
) => {
    queryClient.invalidateQueries({ queryKey: ["admin-policies"] });
    queryClient.invalidateQueries({ queryKey: ["policies"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
};

export const useCreatePolicy = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreatePolicyPayload) =>
            adminRequests.createPolicy(payload),
        onSuccess: () => invalidatePolicyQueries(queryClient),
    });
};

export const useUpdatePolicy = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: string;
            payload: UpdatePolicyPayload;
        }) => adminRequests.updatePolicy(id, payload),
        onSuccess: () => invalidatePolicyQueries(queryClient),
    });
};

export const useUpdatePolicyStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            status,
        }: {
            id: string;
            status: "ACTIVE" | "INACTIVE";
        }) => adminRequests.updatePolicyStatus(id, status),
        onSuccess: () => invalidatePolicyQueries(queryClient),
    });
};
