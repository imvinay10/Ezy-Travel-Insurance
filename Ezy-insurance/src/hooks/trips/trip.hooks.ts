import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import {
    type CreateTripPayload,
    type TripFilters,
    tripsRequest,
} from "../../components/trips/trips.request";

export const useCreateTrip =
    () => {
        const queryClient =
            useQueryClient();

        return useMutation({
            mutationFn: (
                payload: CreateTripPayload,
            ) =>
                tripsRequest.createTrip(
                    payload,
                ),

            onSuccess: () => {
                queryClient.invalidateQueries(
                    {
                        queryKey: [
                            "my-trips",
                        ],
                    },
                );
            },
        });
    };

export const useMyTrips =
    (filters?: TripFilters) => {
        return useQuery({
            queryKey: [
                "my-trips",
                filters,
            ],
            queryFn: () =>
                tripsRequest.getMyTrips(
                    filters,
                ),
        });
    };

export const useAllTrips =
    (filters?: TripFilters) => {
        return useQuery({
            queryKey: [
                "all-trips",
                filters,
            ],
            queryFn: () =>
                tripsRequest.getAllTrips(
                    filters,
                ),
        });
    };
