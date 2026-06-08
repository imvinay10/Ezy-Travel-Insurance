import { useState } from "react";

import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
} from "@mui/material";

import { useCreateClaim } from "../../hooks/trips/trip.hooks";

interface ClaimFormData {
    incidentDescription: string;
    incidentDate: string;
    claimedAmount: string;
    documents: string;
}

interface ClaimDialogProps {
    open: boolean;
    onClose: () => void;
    tripId: string;
}

function ClaimDialog({ open, onClose, tripId }: ClaimDialogProps) {
    const [formData, setFormData] = useState<ClaimFormData>({
        incidentDescription: "",
        incidentDate: "",
        claimedAmount: "",
        documents: "",
    });

    const createClaimMutation = useCreateClaim();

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
            });
            setFormData({
                incidentDescription: "",
                incidentDate: "",
                claimedAmount: "",
                documents: "",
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
