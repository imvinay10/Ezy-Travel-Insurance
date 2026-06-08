

export interface Companion {
    firstName: string;
    lastName: string;
    relationship: string;
    age: number;
}

export interface Trip {
    id: string;
    destinationCountry: string;
    startDate: string;
    endDate: string;
    travelerAge: number;
    travelers: number;
    purpose: string;
    policyId?: string;
    policyName?: string;
    policyPremiumAmount?: number;
    policyCoverageAmount?: number;
    policyCurrency?: string;
    status: string;
    notes?: string;
    createdAt: string;
    companions?: Companion[];
}
