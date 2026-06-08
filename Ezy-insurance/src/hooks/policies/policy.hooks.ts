import { useQuery } from "@tanstack/react-query";

import { policiesRequest } from "../../components/policies/policies.request";

export const usePolicies = () => {
    return useQuery({
        queryKey: ["policies"],
        queryFn:
            policiesRequest.getPolicies,
    });
};
