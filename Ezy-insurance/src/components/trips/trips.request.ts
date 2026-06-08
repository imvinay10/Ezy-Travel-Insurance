import axiosInstance from "../../config/axiosInstance";

export interface CreateTripPayload {
    primaryTravelerName: string;
    destinationCountry: string;
    startDate: string;
    endDate: string;
    travelerAge: number;
    purpose: string;
    travelers: number;
    companions: Companion[];
    policyId?: string;
    notes?: string;
}

export interface Companion {
    firstName: string;
    lastName: string;
    relationship: string;
    age: string;
}

export interface TripFilters {
    destinationCountry?: string;
    purpose?: string;
    status?: string;
    startDateFrom?: string;
    startDateTo?: string;
    endDateFrom?: string;
    endDateTo?: string;
}

const cleanFilters = (filters?: TripFilters) => {
    if (!filters) {
        return undefined;
    }
    return Object.fromEntries(
        Object.entries(filters).filter(([, value]) => Boolean(value)),
    );
};

export const tripsRequest = {
    createTrip: async (payload: CreateTripPayload) => {
        const response = await axiosInstance.post("/trips", payload);
        return response.data;
    },

    getMyTrips: async (filters?: TripFilters) => {
        const response = await axiosInstance.get("/trips/my-trips", {
            params: cleanFilters(filters),
        });
        return response.data;
    },

    getAllTrips: async (filters?: TripFilters) => {
        const response = await axiosInstance.get("/trips", {
            params: cleanFilters(filters),
        });
        return response.data;
    },
};
