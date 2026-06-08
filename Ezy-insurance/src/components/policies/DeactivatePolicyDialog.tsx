import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { useUpdatePolicyStatus } from "../../hooks/admin/useAdminPolicyMutations";
import { usePolicyDialogStore } from "../../store/policyDialog.store";

function DeactivatePolicyDialog() {
    const { isDeactivateOpen, deactivatingPolicy, closeDeactivatePolicy } =
        usePolicyDialogStore();
    const statusMutation = useUpdatePolicyStatus();
    const [error, setError] = useState("");

    const handleDeactivate = async () => {
        if (!deactivatingPolicy) return;

        setError("");

        try {
            await statusMutation.mutateAsync({
                id: deactivatingPolicy.id,
                status: "INACTIVE",
            });
            closeDeactivatePolicy();
        } catch (err: unknown) {
            const message =
                (err as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message ||
                "Unable to deactivate policy. Please try again.";
            setError(Array.isArray(message) ? message.join(", ") : message);
        }
    };

    const handleClose = () => {
        setError("");
        closeDeactivatePolicy();
    };

    return (
        <Dialog open={isDeactivateOpen} onClose={handleClose} maxWidth="xs" fullWidth>
            <DialogTitle>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <WarningAmberIcon color="warning" />
                    <Typography variant="h6">Deactivate Policy</Typography>
                </Box>
            </DialogTitle>

            <DialogContent>
                <Stack spacing={2}>
                    {error && <Alert severity="error">{error}</Alert>}

                    <Typography>
                        Are you sure you want to deactivate{" "}
                        <strong>{deactivatingPolicy?.name}</strong> (
                        {deactivatingPolicy?.code})? This action can be reversed by
                        activating the policy again.
                    </Typography>
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button onClick={handleClose} disabled={statusMutation.isPending}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleDeactivate}
                    disabled={statusMutation.isPending}
                >
                    {statusMutation.isPending ? "Deactivating..." : "Deactivate"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default DeactivatePolicyDialog;