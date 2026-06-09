import { useQuery } from "@tanstack/react-query";
import { adminRequests } from "../../requests/admin/admin.requests";

export const useAdminStats = () =>
    useQuery({ queryKey: ["admin-stats"], queryFn: adminRequests.getStats });

export const useAdminUsers = () =>
    useQuery({ queryKey: ["admin-users"], queryFn: adminRequests.getUsers });

export const useAdminTrips = () =>
    useQuery({ queryKey: ["admin-trips"], queryFn: adminRequests.getTrips });

export const useAdminPolicies = () =>
    useQuery({
        queryKey: ["admin-policies"],
        queryFn: adminRequests.getPolicies,
    });

export const useAdminDestinations = () =>
    useQuery({
        queryKey: ["admin-destinations"],
        queryFn: adminRequests.getDestinations,
    });

export const useAdminPayments = () =>
    useQuery({
        queryKey: ["admin-payments"],
        queryFn: adminRequests.getPayments,
    });

export const useAdminAnalytics = () =>
    useQuery({
        queryKey: ["admin-analytics"],
        queryFn: adminRequests.getAnalytics,
    });

export const useAdminClaims = (status?: string) =>
    useQuery({
        queryKey: ["admin-claims", status],
        queryFn: () => adminRequests.getClaims(status),
    });
