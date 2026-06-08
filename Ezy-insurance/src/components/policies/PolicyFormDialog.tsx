import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Chip,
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
import moment from "moment";
import { useEffect, useMemo, useState } from "react";
import type { Policy } from "../../components/policies/policies.request";
import {
    useCreatePolicy,
    useUpdatePolicy,
} from "../../hooks/admin/useAdminPolicyMutations";
import { usePolicyDialogStore } from "../../store/policyDialog.store";

type PolicyType = "ONE_TIME_TRIP" | "LONG_TERM";
type ApplicablePerson = "INDIVIDUAL" | "COUPLE" | "FAMILY" | "GROUP";
type CoverageRegion = "DOMESTIC" | "INTERNATIONAL" | "BOTH";
type TravelFrequency = "SINGLE_TRIP" | "MULTI_TRIP";
type CoverageFeature =
    | "MEDICAL_COVERAGE"
    | "TRIP_CANCELLATION"
    | "FLIGHT_DELAY"
    | "LOST_BAGGAGE"
    | "PASSPORT_LOSS"
    | "EMERGENCY_ASSISTANCE";

type Option<T> = { value: T; label: string };

type FormState = {
    code: string;
    name: string;
    description: string;
    policyType: PolicyType | null;
    durationMonths: number | null;
    applicablePersons: ApplicablePerson[];
    coverageAmount: string;
    premiumAmount: string;
    currency: string;
    refundable: boolean;
    cancellable: boolean;
    coolingOffDays: number;
    coolingOffRefundPercentage: number;
    status: "ACTIVE" | "INACTIVE";
    coverageRegion: CoverageRegion | null;
    travelFrequency: TravelFrequency | null;
    minAge: string;
    maxAge: string;
    maxTripDuration: string;
    maxAdults: string;
    maxChildren: string;
    coverageFeatures: CoverageFeature[];
    saleStartDate: string | null;
    saleEndDate: string | null;
};

const formatMoney = (amount: number, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);

const emptyForm: FormState = {
    code: "",
    name: "",
    description: "",
    policyType: null,
    durationMonths: null,
    applicablePersons: [],
    coverageAmount: "",
    premiumAmount: "",
    currency: "INR",
    refundable: true,
    cancellable: true,
    coolingOffDays: 14,
    coolingOffRefundPercentage: 100,
    status: "ACTIVE",
    coverageRegion: null,
    travelFrequency: null,
    minAge: "",
    maxAge: "",
    maxTripDuration: "",
    maxAdults: "",
    maxChildren: "",
    coverageFeatures: [],
    saleStartDate: null,
    saleEndDate: null,
};

const policyTypeOptions: Option<PolicyType>[] = [
    { value: "ONE_TIME_TRIP", label: "One Time Trip" },
    { value: "LONG_TERM", label: "Long Term (1-3 Years)" },
];

const durationOptions: Option<number>[] = [
    { value: 1, label: "1 Month" },
    { value: 12, label: "12 Months" },
    { value: 24, label: "24 Months" },
    { value: 36, label: "36 Months" },
];

const applicablePersonOptions: Option<ApplicablePerson>[] = [
    { value: "INDIVIDUAL", label: "Individual" },
    { value: "COUPLE", label: "Couple" },
    { value: "FAMILY", label: "Family" },
    { value: "GROUP", label: "Group" },
];

const coverageRegionOptions: Option<CoverageRegion>[] = [
    { value: "DOMESTIC", label: "Domestic" },
    { value: "INTERNATIONAL", label: "International" },
    { value: "BOTH", label: "Both" },
];

const travelFrequencyOptions: Option<TravelFrequency>[] = [
    { value: "SINGLE_TRIP", label: "Single Trip" },
    { value: "MULTI_TRIP", label: "Multi Trip" },
];

const coverageFeatureOptions: { value: CoverageFeature; label: string }[] = [
    { value: "MEDICAL_COVERAGE", label: "Medical Coverage" },
    { value: "TRIP_CANCELLATION", label: "Trip Cancellation" },
    { value: "FLIGHT_DELAY", label: "Flight Delay" },
    { value: "LOST_BAGGAGE", label: "Lost Baggage" },
    { value: "PASSPORT_LOSS", label: "Passport Loss" },
    { value: "EMERGENCY_ASSISTANCE", label: "Emergency Assistance" },
];

function PolicyFormDialog() {
    const { isFormOpen, mode, editingPolicy, closePolicyForm } =
        usePolicyDialogStore();

    const createMutation = useCreatePolicy();
    const updateMutation = useUpdatePolicy();

    const [form, setForm] = useState<FormState>(emptyForm);
    const [error, setError] = useState("");

    const isEdit = mode === "edit";
    const isPending = createMutation.isPending || updateMutation.isPending;

    const [selectedPolicyType, setSelectedPolicyType] =
        useState<Option<PolicyType> | null>(null);
    const [selectedDuration, setSelectedDuration] =
        useState<Option<number> | null>(null);

    useEffect(() => {
        if (!isFormOpen) {
            return;
        }

        if (editingPolicy) {
            const policyTypeOpt = policyTypeOptions.find(
                (opt) => opt.value === (editingPolicy as Policy).policyType,
            );
            setSelectedPolicyType(policyTypeOpt ?? null);

            const durationVal = (editingPolicy as Policy).durationMonths;
            const durationOpt = durationOptions.find(
                (opt) => opt.value === durationVal,
            );
            setSelectedDuration(
                durationOpt ?? {
                    value: durationVal as number,
                    label: `${durationVal} Months`,
                },
            );

            setForm({
                code: editingPolicy.code,
                name: editingPolicy.name,
                description: editingPolicy.description,
                policyType: (editingPolicy as Policy).policyType,
                durationMonths:
                    (editingPolicy as Policy).durationMonths ?? null,
                applicablePersons:
                    (editingPolicy as Policy).applicablePersons ?? [],
                coverageAmount:
                    (editingPolicy as Policy).coverageAmount?.toString() ?? "",
                premiumAmount:
                    (editingPolicy as Policy).premiumAmount?.toString() ?? "",
                currency: editingPolicy.currency ?? "INR",
                refundable: (editingPolicy as Policy).refundable ?? true,
                cancellable: (editingPolicy as Policy).cancellable ?? true,
                coolingOffDays: (editingPolicy as Policy).coolingOffDays ?? 14,
                coolingOffRefundPercentage:
                    (editingPolicy as Policy).coolingOffRefundPercentage ?? 100,
                status:
                    (editingPolicy as Policy).status === "INACTIVE"
                        ? "INACTIVE"
                        : "ACTIVE",
                coverageRegion: (editingPolicy as Policy).coverageRegion,
                travelFrequency: (editingPolicy as Policy).travelFrequency,
                minAge: (editingPolicy as Policy).minAge?.toString() ?? "",
                maxAge: (editingPolicy as Policy).maxAge?.toString() ?? "",
                maxTripDuration:
                    (editingPolicy as Policy).maxTripDuration?.toString() ?? "",
                maxAdults:
                    (editingPolicy as Policy).maxAdults?.toString() ?? "",
                maxChildren:
                    (editingPolicy as Policy).maxChildren?.toString() ?? "",
                coverageFeatures:
                    (editingPolicy as Policy).coverageFeatures ?? [],
                saleStartDate: (editingPolicy as Policy).saleStartDate ?? null,
                saleEndDate: (editingPolicy as Policy).saleEndDate ?? null,
            });
        } else {
            setForm(emptyForm);
            setSelectedPolicyType(null);
            setSelectedDuration(null);
        }

        setError("");
    }, [isFormOpen, editingPolicy]);

    const preview = useMemo(() => {
        const coverage = Number(form.coverageAmount) || 0;
        const premium = Number(form.premiumAmount) || 0;

        return { coverage, premium };
    }, [form.coverageAmount, form.premiumAmount]);

    const handleChange = (
        field: keyof FormState,
        value: string | boolean | string[] | CoverageFeature[],
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const today = useMemo(() => new Date(), []);

    const validate = () => {
        if (!form.code.trim()) return "Policy code is required";
        if (!form.name.trim()) return "Policy name is required";
        if (!form.description.trim()) return "Description is required";
        if (!form.policyType) return "Policy type is required";
        if (!form.durationMonths) return "Policy duration is required";
        if (!form.applicablePersons.length)
            return "At least one applicable person is required";
        if (!form.coverageAmount || Number(form.coverageAmount) <= 0) {
            return "Coverage amount must be greater than 0";
        }
        if (!form.premiumAmount || Number(form.premiumAmount) <= 0) {
            return "Premium amount must be greater than 0";
        }
        if (!form.coverageRegion) return "Coverage region is required";
        if (!form.travelFrequency) return "Travel frequency is required";
        if (
            form.saleEndDate &&
            form.saleStartDate &&
            form.saleEndDate < form.saleStartDate
        ) {
            return "Sale end date must be after start date";
        }
        return "";
    };

    const handleSubmit = async () => {
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            console.warn("ERROR", validationError, form);
            return;
        }

        const payload: Record<string, unknown> = {
            code: form.code.trim().toUpperCase(),
            name: form.name.trim(),
            description: form.description.trim(),
            policyType: form.policyType,
            durationMonths: form.durationMonths ?? 12,
            applicablePersons: form.applicablePersons,
            coverageAmount: Number(form.coverageAmount),
            premiumAmount: Number(form.premiumAmount),
            currency: form.currency,
            refundable: form.refundable,
            cancellable: form.cancellable,
            coolingOffDays: form.coolingOffDays,
            coolingOffRefundPercentage: form.coolingOffRefundPercentage,
            coverageRegion: form.coverageRegion,
            travelFrequency: form.travelFrequency,
            minAge: form.minAge !== "" ? Number(form.minAge) : null,
            maxAge: form.maxAge !== "" ? Number(form.maxAge) : null,
            maxTripDuration:
                form.maxTripDuration !== ""
                    ? Number(form.maxTripDuration)
                    : null,
            maxAdults: form.maxAdults !== "" ? Number(form.maxAdults) : null,
            maxChildren:
                form.maxChildren !== "" ? Number(form.maxChildren) : null,
            coverageFeatures: form.coverageFeatures,
            saleStartDate: form.saleStartDate
                ? moment(form.saleStartDate)
                      .startOf("day")
                      .toDate()
                      .toISOString()
                : null,
            saleEndDate: form.saleEndDate
                ? moment(form.saleEndDate).endOf("day").toDate().toISOString()
                : null,
            status: form.status,
        };

        try {
            if (isEdit && editingPolicy) {
                await updateMutation.mutateAsync({
                    id: editingPolicy.id,
                    payload,
                });
            } else {
                await createMutation.mutateAsync(
                    payload as Parameters<typeof createMutation.mutateAsync>[0],
                );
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
            maxWidth="lg"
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
                                : "Add a new insurance plan for travelers."}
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
                            sx={{ fontWeight: 700, mb: 2 }}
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
                            <Grid size={{ xs: 12, sm: 6 }}>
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
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Status"
                                    value={form.status}
                                    onChange={(e) =>
                                        handleChange("status", e.target.value)
                                    }
                                >
                                    <MenuItem value="ACTIVE">Active</MenuItem>
                                    <MenuItem value="INACTIVE">
                                        Inactive
                                    </MenuItem>
                                </TextField>
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Plan Type & Duration
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Autocomplete
                                    fullWidth
                                    options={policyTypeOptions}
                                    value={selectedPolicyType}
                                    onChange={(_, value) => {
                                        setSelectedPolicyType(value);
                                        handleChange(
                                            "policyType",
                                            value?.value ?? null,
                                        );
                                    }}
                                    getOptionLabel={(opt) => opt.label}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Policy Type"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Autocomplete
                                    fullWidth
                                    options={durationOptions}
                                    value={selectedDuration}
                                    onChange={(_, value) => {
                                        setSelectedDuration(value);
                                        handleChange(
                                            "durationMonths",
                                            value?.value ?? null,
                                        );
                                    }}
                                    getOptionLabel={(opt) => opt.label}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Policy Duration"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 4 }}>
                                <Autocomplete
                                    fullWidth
                                    multiple
                                    options={applicablePersonOptions}
                                    value={
                                        applicablePersonOptions.filter((opt) =>
                                            form.applicablePersons.includes(
                                                opt.value,
                                            ),
                                        ) ?? []
                                    }
                                    onChange={(_, value) => {
                                        handleChange(
                                            "applicablePersons",
                                            value.map((opt) => opt.value),
                                        );
                                    }}
                                    getOptionLabel={(opt) => opt.label}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Applicable Persons"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Pricing & Currency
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
                                    <MenuItem value="GBP">GBP (£)</MenuItem>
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
                                    label="Premium Amount"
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

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Travel Configuration
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Coverage Region"
                                    value={form.coverageRegion ?? ""}
                                    onChange={(e) =>
                                        handleChange(
                                            "coverageRegion",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <MenuItem value="">-- Select --</MenuItem>
                                    <MenuItem value="DOMESTIC">
                                        Domestic
                                    </MenuItem>
                                    <MenuItem value="INTERNATIONAL">
                                        International
                                    </MenuItem>
                                    <MenuItem value="BOTH">Both</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    select
                                    label="Travel Frequency"
                                    value={form.travelFrequency ?? ""}
                                    onChange={(e) =>
                                        handleChange(
                                            "travelFrequency",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <MenuItem value="">-- Select --</MenuItem>
                                    <MenuItem value="SINGLE_TRIP">
                                        Single Trip
                                    </MenuItem>
                                    <MenuItem value="MULTI_TRIP">
                                        Multi Trip
                                    </MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Min Age"
                                    value={form.minAge}
                                    onChange={(e) =>
                                        handleChange("minAge", e.target.value)
                                    }
                                    InputProps={{
                                        inputProps: { min: 0, max: 120 },
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Max Age"
                                    value={form.maxAge}
                                    onChange={(e) =>
                                        handleChange("maxAge", e.target.value)
                                    }
                                    InputProps={{
                                        inputProps: { min: 0, max: 120 },
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Max Trip Duration (Days)"
                                    value={form.maxTripDuration}
                                    onChange={(e) =>
                                        handleChange(
                                            "maxTripDuration",
                                            e.target.value,
                                        )
                                    }
                                    InputProps={{ inputProps: { min: 0 } }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Max Adults"
                                    value={form.maxAdults}
                                    onChange={(e) =>
                                        handleChange(
                                            "maxAdults",
                                            e.target.value,
                                        )
                                    }
                                    InputProps={{ inputProps: { min: 0 } }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Max Children"
                                    value={form.maxChildren}
                                    onChange={(e) =>
                                        handleChange(
                                            "maxChildren",
                                            e.target.value,
                                        )
                                    }
                                    InputProps={{ inputProps: { min: 0 } }}
                                />
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Cooling Off & Refunds
                        </Typography>
                        <Grid container spacing={2} alignItems="center">
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Cooling Off Days"
                                    value={form.coolingOffDays}
                                    InputProps={{ inputProps: { min: 0 } }}
                                    onChange={(e) =>
                                        handleChange(
                                            "coolingOffDays",
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Cooling Off Refund %"
                                    value={form.coolingOffRefundPercentage}
                                    InputProps={{
                                        inputProps: { min: 0, max: 100 },
                                    }}
                                    onChange={(e) =>
                                        handleChange(
                                            "coolingOffRefundPercentage",
                                            Number(e.target.value),
                                        )
                                    }
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={form.cancellable}
                                            onChange={(e) =>
                                                handleChange(
                                                    "cancellable",
                                                    e.target.checked,
                                                )
                                            }
                                            color="success"
                                        />
                                    }
                                    label="Cancellable"
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 3 }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={form.refundable}
                                            onChange={(e) =>
                                                handleChange(
                                                    "refundable",
                                                    e.target.checked,
                                                )
                                            }
                                            color="success"
                                        />
                                    }
                                    label="Refundable"
                                />
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Coverage Features
                        </Typography>
                        <Autocomplete
                            fullWidth
                            multiple
                            size="small"
                            options={coverageFeatureOptions}
                            value={coverageFeatureOptions.filter((opt) =>
                                form.coverageFeatures.includes(opt.value),
                            )}
                            onChange={(_, value) =>
                                handleChange(
                                    "coverageFeatures",
                                    value.map((opt) => opt.value),
                                )
                            }
                            getOptionLabel={(opt) => opt.label}
                            renderTags={(tagValue, getTagProps) =>
                                tagValue.map((option, index) => (
                                    <Chip
                                        {...getTagProps({ index })}
                                        key={option.value}
                                        label={option.label}
                                        color="success"
                                        variant="outlined"
                                        size="small"
                                    />
                                ))
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Select Features"
                                />
                            )}
                        />
                    </Box>

                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Sale Duration (Optional)
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Sale Start Date"
                                    type="date"
                                    value={form.saleStartDate ?? ""}
                                    onChange={(e) =>
                                        handleChange(
                                            "saleStartDate",
                                            e.target.value || null,
                                        )
                                    }
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Sale End Date"
                                    type="date"
                                    value={form.saleEndDate ?? ""}
                                    min={
                                        form.saleStartDate
                                            ? form.saleStartDate
                                            : undefined
                                    }
                                    onChange={(e) =>
                                        handleChange(
                                            "saleEndDate",
                                            e.target.value || null,
                                        )
                                    }
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                />
                            </Grid>
                            <Grid size={12} sx={{ mt: -1 }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    Leave both dates empty if the plan is always
                                    available.
                                </Typography>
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
                                Coverage Amount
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
                                Premium Amount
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
                                    Status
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
