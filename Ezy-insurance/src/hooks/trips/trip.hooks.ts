import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
    type CreateTripPayload,
    type TripFilters,
    tripsRequest,
    usersRequest,
} from "../../components/trips/trips.request";

export const useCreateTrip = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateTripPayload) =>
            tripsRequest.createTrip(payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["my-trips"],
            });
        },
    });
};

export const useMyTrips = (filters?: TripFilters) => {
    return useQuery({
        queryKey: ["my-trips", filters],
        queryFn: () =>
            tripsRequest
                .getMyTrips(
                    filters as Parameters<typeof tripsRequest.getMyTrips>[0],
                )
                .then((res) => res.data),
    });
};

export const useAllTrips = (filters?: TripFilters) => {
    return useQuery({
        queryKey: ["all-trips", filters],
        queryFn: () =>
            tripsRequest
                .getAllTrips(
                    filters as Parameters<typeof tripsRequest.getAllTrips>[0],
                )
                .then((res) => res.data),
    });
};

export const useCancelTrip = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => tripsRequest.cancelTrip(id),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["my-trips"],
            });
        },
    });
};

export const useUpdateTrip = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            payload,
        }: {
            id: string;
            payload: Partial<CreateTripPayload>;
        }) => tripsRequest.updateTrip(id, payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["my-trips"],
            });
        },
    });
};

export function useCreateClaim() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: tripsRequest.createClaim,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["my-trips"] });
            queryClient.invalidateQueries({ queryKey: ["claims"] });
        },
    });
}

export function useClaims(filters?: { userId?: string; tripId?: string }) {
    return useQuery({
        queryKey: ["claims", filters],
        queryFn: () => tripsRequest.getClaims(filters).then((res) => res.data),
    });
}

export function useClaim(id: string) {
    return useQuery({
        queryKey: ["claims", id],
        queryFn: () => tripsRequest.getClaim(id).then((res) => res.data),
        enabled: !!id,
    });
}

export const useActiveUserPolicy = () => {
    return useQuery({
        queryKey: ["active-user-policy"],
        queryFn: () => usersRequest.getActivePolicy().then((res) => res.data),
    });
};

export const useMyPolicies = () => {
    return useQuery({
        queryKey: ["my-policies"],
        queryFn: () => usersRequest.getMyPolicies().then((res) => res.data),
    });
};

export const usePurchasePolicy = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (policyId: string) => usersRequest.purchasePolicy({ policyId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["active-user-policy"] });
            queryClient.invalidateQueries({ queryKey: ["my-policies"] });
        },
    });
};
