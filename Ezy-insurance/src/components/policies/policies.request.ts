import axiosInstance from "../../config/axiosInstance";

export interface Policy {
    id: string;
    code: string;
    name: string;
    description: string;
    coverageAmount: number;
    premiumAmount: number;
    currency: string;
    status: string;
}

export const policiesRequest = {
    getPolicies: async () => {
        const response =
            await axiosInstance.get(
                "/policies",
            );

        return response.data;
    },
};
