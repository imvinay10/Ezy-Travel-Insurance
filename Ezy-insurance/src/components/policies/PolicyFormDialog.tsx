import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControlLabel,
    Grid,
    InputAdornment,
    MenuItem,
    Stack,
    Switch,
    TextField,
    Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import {
    useCreatePolicy,
    useUpdatePolicy,
} from "../../hooks/admin/useAdminPolicyMutations";
import { usePolicyDialogStore } from "../../store/policyDialog.store";

const formatMoney = (amount: number, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);

const emptyForm = {
    code: "",
    name: "",
    description: "",
    coverageAmount: "",
    premiumAmount: "",
    currency: "INR",
    status: "ACTIVE" as "ACTIVE" | "INACTIVE",
};

function PolicyFormDialog() {
    const { isFormOpen, mode, editingPolicy, closePolicyForm } =
        usePolicyDialogStore();

    const createMutation = useCreatePolicy();
    const updateMutation = useUpdatePolicy();

    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");

    const isEdit = mode === "edit";
    const isPending = createMutation.isPending || updateMutation.isPending;

    useEffect(() => {
        if (!isFormOpen) {
            return;
        }

        if (editingPolicy) {
            setForm({
                code: editingPolicy.code,
                name: editingPolicy.name,
                description: editingPolicy.description,
                coverageAmount: String(editingPolicy.coverageAmount),
                premiumAmount: String(editingPolicy.premiumAmount),
                currency: editingPolicy.currency || "INR",
                status:
                    editingPolicy.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
            });
        } else {
            setForm(emptyForm);
        }

        setError("");
    }, [isFormOpen, editingPolicy]);

    const preview = useMemo(() => {
        const coverage = Number(form.coverageAmount) || 0;
        const premium = Number(form.premiumAmount) || 0;

        return { coverage, premium };
    }, [form.coverageAmount, form.premiumAmount]);

    const handleChange = (field: string, value: string | boolean) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const validate = () => {
        if (!form.code.trim()) return "Policy code is required";
        if (!form.name.trim()) return "Policy name is required";
        if (!form.description.trim()) return "Description is required";
        if (!form.coverageAmount || Number(form.coverageAmount) <= 0) {
            return "Coverage amount must be greater than 0";
        }
        if (!form.premiumAmount || Number(form.premiumAmount) <= 0) {
            return "Premium amount must be greater than 0";
        }
        return "";
    };

    const handleSubmit = async () => {
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }

        const payload = {
            code: form.code.trim().toUpperCase(),
            name: form.name.trim(),
            description: form.description.trim(),
            coverageAmount: Number(form.coverageAmount),
            premiumAmount: Number(form.premiumAmount),
            currency: form.currency,
            status: form.status,
        };

        try {
            if (isEdit && editingPolicy) {
                await updateMutation.mutateAsync({
                    id: editingPolicy.id,
                    payload,
                });
            } else {
                await createMutation.mutateAsync(payload);
            }

            closePolicyForm();
        } catch (err: unknown) {
            const message =
                (err as { response?: { data?: { message?: string } } })
                    ?.response?.data?.message ||
                "Unable to save policy. Please try again.";
            setError(Array.isArray(message) ? message.join(", ") : message);
        }
    };

    return (
        <Dialog
            open={isFormOpen}
            onClose={closePolicyForm}
            maxWidth="md"
            fullWidth
            slotProps={{
                paper: {
                    sx: { borderRadius: 3, overflow: "hidden" },
                },
            }}
        >
            <DialogTitle
                sx={{
                    background:
                        "linear-gradient(135deg, #fff7f0 0%, #ffffff 60%)",
                    py: 3,
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 2,
                            bgcolor: "#f0954f",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <ShieldOutlinedIcon />
                    </Box>
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>
                            {isEdit ? "Edit Policy" : "Create New Policy"}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {isEdit
                                ? "Update plan details, pricing, and availability."
                                : "Add a new insurance plan for travelers to choose."}
                        </Typography>
                    </Box>
                </Box>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ py: 3 }}>
                <Stack spacing={3}>
                    {error && <Alert severity="error">{error}</Alert>}

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 1.5 }}
                        >
                            Basic Information
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    label="Policy Code"
                                    placeholder="EZ-BASIC"
                                    value={form.code}
                                    onChange={(e) =>
                                        handleChange("code", e.target.value)
                                    }
                                    slotProps={{
                                        input: {
                                            sx: { textTransform: "uppercase" },
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 8 }}>
                                <TextField
                                    fullWidth
                                    label="Policy Name"
                                    placeholder="Basic Cover"
                                    value={form.name}
                                    onChange={(e) =>
                                        handleChange("name", e.target.value)
                                    }
                                />
                            </Grid>
                            <Grid size={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Description"
                                    placeholder="Describe what this plan covers..."
                                    value={form.description}
                                    onChange={(e) =>
                                        handleChange(
                                            "description",
                                            e.target.value,
                                        )
                                    }
                                />
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 1.5 }}
                        >
                            Pricing & Coverage
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Currency"
                                    value={form.currency}
                                    onChange={(e) =>
                                        handleChange("currency", e.target.value)
                                    }
                                >
                                    <MenuItem value="INR">INR (₹)</MenuItem>
                                    <MenuItem value="USD">USD ($)</MenuItem>
                                    <MenuItem value="EUR">EUR (€)</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Coverage Amount"
                                    value={form.coverageAmount}
                                    onChange={(e) =>
                                        handleChange(
                                            "coverageAmount",
                                            e.target.value,
                                        )
                                    }
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    {form.currency}
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Premium (per day)"
                                    value={form.premiumAmount}
                                    onChange={(e) =>
                                        handleChange(
                                            "premiumAmount",
                                            e.target.value,
                                        )
                                    }
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    {form.currency}
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                sm: "repeat(3, 1fr)",
                            },
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                p: 2,
                                borderRadius: 2,
                                bgcolor: "#fff7f0",
                                border: "1px solid #f2d5bf",
                            }}
                        >
                            <Typography variant="body2" color="text.secondary">
                                Coverage
                            </Typography>
                            <Typography sx={{ fontWeight: 700 }}>
                                {formatMoney(preview.coverage, form.currency)}
                            </Typography>
                        </Box>
                        <Box
                            sx={{
                                p: 2,
                                borderRadius: 2,
                                bgcolor: "#f7fbff",
                                border: "1px solid #cfe2f3",
                            }}
                        >
                            <Typography variant="body2" color="text.secondary">
                                Daily Premium
                            </Typography>
                            <Typography sx={{ fontWeight: 700 }}>
                                {formatMoney(preview.premium, form.currency)}
                            </Typography>
                        </Box>
                        <Box
                            sx={{
                                p: 2,
                                borderRadius: 2,
                                bgcolor: "#f7fff8",
                                border: "1px solid #cfe8d2",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <Box>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Availability
                                </Typography>
                                <Typography sx={{ fontWeight: 700 }}>
                                    {form.status === "ACTIVE"
                                        ? "Active"
                                        : "Inactive"}
                                </Typography>
                            </Box>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={form.status === "ACTIVE"}
                                        onChange={(e) =>
                                            handleChange(
                                                "status",
                                                e.target.checked
                                                    ? "ACTIVE"
                                                    : "INACTIVE",
                                            )
                                        }
                                        color="success"
                                    />
                                }
                                label=""
                            />
                        </Box>
                    </Box>
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2.5, bgcolor: "#fafafa" }}>
                <Button onClick={closePolicyForm} disabled={isPending}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={isPending}
                    sx={{ bgcolor: "#f0954f", px: 4 }}
                >
                    {isPending
                        ? "Saving..."
                        : isEdit
                          ? "Save Changes"
                          : "Create Policy"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default PolicyFormDialog;
