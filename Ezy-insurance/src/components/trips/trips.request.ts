import { baseAPI } from "../../config/api.ts";

export interface CreateTripPayload {
  primaryTravelerName?: string;
  destinationCountry: string;
  startDate: string;
  endDate: string;
  travelerAge?: number;
  travelers?: number;
  purpose: string;
  notes?: string;
  policyId?: string;
  status?: string;
  companions?: Array<{
    firstName: string;
    lastName: string;
    relationship: string;
    age: number;
  }>;
}

export type Companion = {
  firstName: string;
  lastName: string;
  relationship: string;
  age: number;
};

export interface TripFilters {
  destinationCountry?: string;
  purpose?: string;
  status?: string;
  startDateFrom?: string;
  startDateTo?: string;
  endDateFrom?: string;
  endDateTo?: string;
}

export interface CreateClaimPayload {
  tripId: string;
  incidentDescription: string;
  incidentDate: string;
  claimedAmount?: number;
  documents?: string;
  insurancePolicyId?: string;
}

export const tripsRequest = {
    getMyTrips: (filters?: Record<string, unknown>) =>
        baseAPI.get("/trips/my-trips", { params: filters }),

    getAllTrips: (filters?: Record<string, unknown>) =>
        baseAPI.get("/trips", { params: filters }),

    createTrip: (data: unknown) => baseAPI.post("/trips", data),

    updateTrip: (id: string, data: unknown) =>
        baseAPI.patch(`/trips/${id}`, data),

    cancelTrip: (id: string) => baseAPI.patch(`/trips/${id}/cancel`),

    updateAmountStatus: (id: string, data: { amountStatus: string }) =>
        baseAPI.patch(`/trips/${id}/amount-status`, data),

    createClaim: (data: unknown) => baseAPI.post("/claims", data),

    getClaims: (params?: Record<string, unknown>) =>
        baseAPI.get("/claims", { params }),

    getClaim: (id: string) => baseAPI.get(`/claims/${id}`),

    updateClaim: (id: string, data: unknown) =>
        baseAPI.patch(`/claims/${id}`, data),
};

export const usersRequest = {
    getActivePolicy: () => baseAPI.get("/users/policies/active"),
    getMyPolicies: () => baseAPI.get("/users/policies"),
    purchasePolicy: (data: { policyId: string }) => baseAPI.post("/users/policies/purchase", data),
};