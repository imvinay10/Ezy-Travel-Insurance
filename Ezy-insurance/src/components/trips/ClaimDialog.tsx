import { useState } from "react";

import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    TextField,
} from "@mui/material";

import { useCreateClaim, useMyPolicies } from "../../hooks/trips/trip.hooks";

interface ClaimFormData {
    incidentDescription: string;
    incidentDate: string;
    claimedAmount: string;
    documents: string;
    insurancePolicyId: string;
}

interface ClaimDialogProps {
    open: boolean;
    onClose: () => void;
    tripId: string;
}

interface UserPolicy {
    id: string;
    policyId: string;
    policy: {
        id: string;
        name: string;
        coverageAmount: number;
    };
    expiryDate: string;
}

function ClaimDialog({ open, onClose, tripId }: ClaimDialogProps) {
    const [formData, setFormData] = useState<ClaimFormData>({
        incidentDescription: "",
        incidentDate: "",
        claimedAmount: "",
        documents: "",
        insurancePolicyId: "",
    });

    const createClaimMutation = useCreateClaim();
    const { data: myPolicies = [] } = useMyPolicies();

    const handleSubmit = async () => {
        try {
            await createClaimMutation.mutateAsync({
                tripId,
                incidentDescription: formData.incidentDescription,
                incidentDate: formData.incidentDate,
                claimedAmount: formData.claimedAmount
                    ? Number(formData.claimedAmount)
                    : undefined,
                documents: formData.documents || undefined,
                insurancePolicyId: formData.insurancePolicyId || undefined,
            });
            setFormData({
                incidentDescription: "",
                incidentDate: "",
                claimedAmount: "",
                documents: "",
                insurancePolicyId: "",
            });
            onClose();
        } catch (err) {
            console.error("Failed to create claim:", err);
        }
    };

    const handleChange = (field: keyof ClaimFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData((prev) => ({
            ...prev,
            [field]: e.target.value,
        }));
    };

    const policiesWithTrip = (myPolicies as UserPolicy[]).filter(
        (userPolicy) => new Date(userPolicy.expiryDate) > new Date()
    );

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>File Insurance Claim</DialogTitle>
            <DialogContent>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                    <TextField
                        label="Incident Description"
                        multiline
                        rows={4}
                        fullWidth
                        value={formData.incidentDescription}
                        onChange={handleChange("incidentDescription")}
                        placeholder="Describe the incident..."
                    />
                    <TextField
                        label="Incident Date"
                        type="date"
                        fullWidth
                        value={formData.incidentDate}
                        onChange={handleChange("incidentDate")}
                        slotProps={{
                            inputLabel: { shrink: true },
                        }}
                    />
                    <TextField
                        label="Claimed Amount"
                        type="number"
                        fullWidth
                        value={formData.claimedAmount}
                        onChange={handleChange("claimedAmount")}
                        slotProps={{
                            input: { inputProps: { min: 0 } },
                        }}
                    />
                    <TextField
                        label="Documents (URLs or references)"
                        multiline
                        rows={2}
                        fullWidth
                        value={formData.documents}
                        onChange={handleChange("documents")}
                        placeholder="Paste document links or reference numbers"
                    />
                    {policiesWithTrip.length > 0 && (
                        <TextField
                            select
                            fullWidth
                            label="Insurance Policy"
                            value={formData.insurancePolicyId}
                            onChange={handleChange("insurancePolicyId")}
                            helperText="Select which policy to file the claim against (leave empty for trip's assigned policy)"
                        >
                            <MenuItem value="">Trip's assigned policy</MenuItem>
                            {policiesWithTrip.map((userPolicy) => (
                                <MenuItem key={userPolicy.id} value={userPolicy.policyId}>
                                    {userPolicy.policy.name} - Coverage: ₹{Number(userPolicy.policy.coverageAmount).toLocaleString()}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={createClaimMutation.isPending}
                    sx={{ bgcolor: "#f0954f" }}
                >
                    {createClaimMutation.isPending ? "Submitting..." : "Submit Claim"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ClaimDialog;
