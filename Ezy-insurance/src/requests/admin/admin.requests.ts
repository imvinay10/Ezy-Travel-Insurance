import axiosInstance from "../../config/axiosInstance";
import type { Policy } from "../../components/policies/policies.request";

export type CreatePolicyPayload = {
    code: string;
    name: string;
    description: string;
    coverageAmount: number;
    premiumAmount: number;
    currency?: string;
    status?: "ACTIVE" | "INACTIVE";
};

export type UpdatePolicyPayload = Partial<CreatePolicyPayload>;

export const adminRequests = {
    getStats: async () => {
        const { data } = await axiosInstance.get("/admin/dashboard/stats");
        return data;
    },
    getUsers: async () => {
        const { data } = await axiosInstance.get("/admin/users");
        return data;
    },
    getTrips: async () => {
        const { data } = await axiosInstance.get("/admin/trips");
        return data;
    },
    getPolicies: async () => {
        const { data } = await axiosInstance.get<Policy[]>("/admin/policies");
        return data;
    },
    createPolicy: async (payload: CreatePolicyPayload) => {
        const { data } = await axiosInstance.post<Policy>(
            "/admin/policies",
            payload,
        );
        return data;
    },
    updatePolicy: async (id: string, payload: UpdatePolicyPayload) => {
        const { data } = await axiosInstance.patch<Policy>(
            `/admin/policies/${id}`,
            payload,
        );
        return data;
    },
    updatePolicyStatus: async (
        id: string,
        status: "ACTIVE" | "INACTIVE",
    ) => {
        const { data } = await axiosInstance.patch<Policy>(
            `/admin/policies/${id}/status`,
            { status },
        );
        return data;
    },
    updateTripPaymentStatus: async (
        id: string,
        amountStatus: "PENDING" | "PAID" | "OVERDUE",
    ) => {
        const { data } = await axiosInstance.patch(
            `/admin/trips/${id}/payment-status`,
            { amountStatus },
        );
        return data;
    },
    getDestinations: async () => {
        const { data } = await axiosInstance.get("/admin/destinations");
        return data;
    },
    getPayments: async () => {
        const { data } = await axiosInstance.get("/admin/payments");
        return data;
    },
    getAnalytics: async () => {
        const { data } = await axiosInstance.get("/admin/analytics");
        return data;
    },
    getClaims: async (status?: string) => {
        const { data } = await axiosInstance.get("/admin/claims", {
            params: { status },
        });
        return data;
    },
    approveClaim: async (id: string, approvedAmount: number, adminNotes: string) => {
        const { data } = await axiosInstance.patch(`/admin/claims/${id}/approve`, {
            approvedAmount,
            adminNotes,
        });
        return data;
    },
    denyClaim: async (id: string, rejectionReason: string) => {
        const { data } = await axiosInstance.patch(`/admin/claims/${id}/deny`, {
            rejectionReason,
        });
        return data;
    },
};
