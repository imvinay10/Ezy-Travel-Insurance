import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography, Chip } from "@mui/material";
import { useState } from "react";

import { usePolicies } from "../../hooks/policies/policy.hooks";
import { usePurchasePolicy, useMyPolicies } from "../../hooks/trips/trip.hooks";
import { useDialogStore } from "../../store/dialog.store";
import type { Policy } from "../policies/policies.request";

function formatMoney(amount?: number, currency = "INR") {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
}

function LongTermPolicyDialog() {
    const { isBuyPolicyOpen, closeBuyPolicy } = useDialogStore();
    const { data: policies = [], isLoading: isLoadingPolicies } = usePolicies();
    const { data: myPolicies = [] } = useMyPolicies();
    const purchasePolicyMutation = usePurchasePolicy();

    const [selectedPolicyId, setSelectedPolicyId] = useState("");

    const longTermPolicies = policies.filter(
        (policy: Policy) => policy.policyType === 'LONG_TERM'
    );

    const activePolicy = myPolicies.find(
        (up: { expiryDate: string }) => new Date(up.expiryDate) > new Date()
    );

    const handlePurchase = async () => {
        if (!selectedPolicyId) return;
        try {
            await purchasePolicyMutation.mutateAsync(selectedPolicyId);
            setSelectedPolicyId("");
            closeBuyPolicy();
        } catch (error) {
            console.error("Failed to purchase policy:", error);
        }
    };

    const selectedPolicy = longTermPolicies.find(
        (policy: Policy) => policy.id === selectedPolicyId
    );

    return (
        <Dialog open={isBuyPolicyOpen} onClose={closeBuyPolicy} maxWidth="sm" fullWidth>
            <DialogTitle>Buy Long-Term Insurance</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    {activePolicy ? (
                        <Alert severity="info">
                            You already have an active long-term policy. Purchasing a new one will extend your coverage.
                        </Alert>
                    ) : (
                        <Alert severity="info">
                            Purchase a long-term insurance plan to automatically cover all your trips within the policy validity period.
                        </Alert>
                    )}

                    <TextField
                        select
                        fullWidth
                        label="Select Long-Term Policy"
                        value={selectedPolicyId}
                        disabled={isLoadingPolicies || purchasePolicyMutation.isPending}
                        onChange={(e) => setSelectedPolicyId(e.target.value)}
                    >
                        {longTermPolicies.map((policy: Policy) => (
                            <MenuItem key={policy.id} value={policy.id}>
                                {policy.name} - Coverage: {formatMoney(policy.coverageAmount, policy.currency)}
                            </MenuItem>
                        ))}
                    </TextField>

                    {selectedPolicy && (
                        <Stack spacing={1}>
                            <Typography variant="body2">
                                <strong>Description:</strong> {selectedPolicy.description}
                            </Typography>
                            <Typography variant="body2">
                                <strong>Coverage Amount:</strong> {formatMoney(selectedPolicy.coverageAmount, selectedPolicy.currency)}
                            </Typography>
                            <Typography variant="body2">
                                <strong>Premium:</strong> {formatMoney(selectedPolicy.premiumAmount, selectedPolicy.currency)} for {selectedPolicy.durationMonths} months
                            </Typography>
                            <Typography variant="body2">
                                <strong>Coverage Region:</strong>{" "}
                                <Chip size="small" label={selectedPolicy.coverageRegion?.replace("_", "-")} />
                            </Typography>
                            <Typography variant="body2">
                                <strong>Travel Frequency:</strong>{" "}
                                <Chip size="small" label={selectedPolicy.travelFrequency?.replace("_", "-")} />
                            </Typography>
                        </Stack>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={closeBuyPolicy}>Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handlePurchase}
                    disabled={!selectedPolicyId || purchasePolicyMutation.isPending}
                    sx={{ bgcolor: "#f0954f" }}
                >
                    {purchasePolicyMutation.isPending ? "Purchasing..." : "Purchase Policy"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default LongTermPolicyDialog;