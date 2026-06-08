import axiosInstance from "../../config/axiosInstance";

export interface Policy {
    id: string;
    code: string;
    name: string;
    description: string;
    policyType: "ONE_TIME_TRIP" | "LONG_TERM";
    durationMonths: number;
    applicablePersons: string[];
    coverageAmount: number;
    premiumAmount: number;
    currency: string;
    refundable: boolean;
    cancellable: boolean;
    coolingOffDays: number;
    coolingOffRefundPercentage: number;
    status: "ACTIVE" | "INACTIVE";
    coverageRegion: "DOMESTIC" | "INTERNATIONAL" | "BOTH";
    travelFrequency: "SINGLE_TRIP" | "MULTI_TRIP";
    minAge: number | null;
    maxAge: number | null;
    maxTripDuration: number | null;
    maxAdults: number | null;
    maxChildren: number | null;
    coverageFeatures: string[];
    saleStartDate: string | null;
    saleEndDate: string | null;
    createdAt: string;
}

export const policiesRequest = {
    getPolicies: async () => {
        const response = await axiosInstance.get("/policies");
        return response.data as Policy[];
    },
    getAvailablePolicies: async () => {
        const response = await axiosInstance.get("/policies/available");
        return response.data as Policy[];
    },
};
