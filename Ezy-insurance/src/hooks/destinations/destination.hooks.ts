import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export interface Destination {
    id: string;
    name: string;
    code: string;
}

export const useDestinations = () => {
    return useQuery({
        queryKey: ["destinations"],
        queryFn: async () => {
            const { data } = await axios.get<Destination[]>(
                `http://localhost:3000/destinations`,
            );
            return data;
        },
    });
};
