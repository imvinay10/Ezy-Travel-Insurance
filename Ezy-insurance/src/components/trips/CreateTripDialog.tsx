import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    InputAdornment,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import { useMemo, useState } from "react";

import travelBg from "../../assets/airplane_icon.png";
import type { Destination } from "../../hooks/destinations/destination.hooks";
import { useDestinations } from "../../hooks/destinations/destination.hooks";
import { usePolicies } from "../../hooks/policies/policy.hooks";
import { useCreateTrip, useActiveUserPolicy } from "../../hooks/trips/trip.hooks";
import { useDialogStore } from "../../store/dialog.store";
import type { Policy } from "../policies/policies.request";
import type { Companion } from "./trips.request";

const formatMoney = (amount?: number, currency = "INR") => {
    if (!amount) {
        return "-";
    }

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
};

function CreateTripDialog() {
    const { isCreateTripOpen, closeCreateTrip } = useDialogStore();

    const createTripMutation = useCreateTrip();

    const { data: policies = [], isLoading: isLoadingPolicies } = usePolicies();
    const { data: destinations = [], isLoading: isLoadingDestinations } =
        useDestinations();
    const { data: activeUserPolicy, isLoading: isLoadingActivePolicy } = useActiveUserPolicy();

    const [formData, setFormData] = useState({
        primaryTravelerName: "",
        destinationCountry: "",
        startDate: "",
        endDate: "",
        purpose: "",
        travelerAge: "",
        travelers: 1,
        policyId: "",
        notes: "",
        companions: [] as Companion[],
    });

const [newCompanion, setNewCompanion] = useState({
        firstName: "",
        lastName: "",
        relationship: "",
        age: 0,
    });

    const selectedPolicy = policies.find(
        (policy: Policy) => policy.id === formData.policyId,
    );

    const tripDays = useMemo(() => {
        if (!formData.startDate || !formData.endDate) {
            return 0;
        }

        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);

        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
            return 0;
        }

        return Math.max(
            1,
            Math.ceil(
                (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
            ),
        );
    }, [formData.startDate, formData.endDate]);

    const totalMembers = useMemo(() => {
        return Math.max(1, Number(formData.travelers || 1));
    }, [formData.travelers]);

    const maxCompanions = Math.max(0, totalMembers - 1);

    const estimatedPremium = useMemo(() => {
        if (!selectedPolicy) {
            return 0;
        }

        return selectedPolicy.premiumAmount * totalMembers * tripDays;
    }, [selectedPolicy, totalMembers, tripDays]);

    const hasActiveLongTermPolicy = activeUserPolicy && activeUserPolicy.policy && !isLoadingActivePolicy;

    const handleChange = (field: string, value: string | number) => {
        if (field === "travelers") {
            const travelers = Math.max(1, Number(value) || 1);

            setFormData((prev) => ({
                ...prev,
                travelers,
                companions: prev.companions.slice(
                    0,
                    Math.max(0, travelers - 1),
                ),
            }));

            return;
        }

        if (field === "startDate") {
            setFormData((prev) => {
                const updatedStartDate = value as string;

                return {
                    ...prev,
                    startDate: updatedStartDate,
                    endDate:
                        prev.endDate &&
                        new Date(prev.endDate) <= new Date(updatedStartDate)
                            ? ""
                            : prev.endDate,
                };
            });

            return;
        }

        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const isDateRangeInvalid = useMemo(() => {
        if (!formData.startDate || !formData.endDate) {
            return false;
        }

        return (
            new Date(formData.endDate).getTime() <=
            new Date(formData.startDate).getTime()
        );
    }, [formData.startDate, formData.endDate]);

    const handleCreateTrip = async () => {
        if (isDateRangeInvalid) {
            return;
        }

        try {
            await createTripMutation.mutateAsync({
                primaryTravelerName: formData.primaryTravelerName,
                destinationCountry: formData.destinationCountry,
                startDate: formData.startDate,
                endDate: formData.endDate,
                travelerAge: Number(formData.travelerAge),
                purpose: formData.purpose,
                travelers: Number(formData.travelers),
                policyId: formData.policyId || undefined,
                notes: formData.notes,
                companions: formData.companions,
            });

            closeCreateTrip();

            setFormData({
                primaryTravelerName: "",
                destinationCountry: "",
                startDate: "",
                endDate: "",
                purpose: "",
                travelerAge: "",
                travelers: 1,
                policyId: "",
                notes: "",
                companions: [],
            });
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <Dialog
            open={isCreateTripOpen}
            onClose={closeCreateTrip}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    py: 3,
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexGrow: 1,
                        cursor: "pointer",
                    }}
                >
                    <Box
                        component="img"
                        src={travelBg}
                        alt="Travel Logo"
                        sx={{
                            width: 40,
                            height: 40,
                        }}
                    />

                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                        }}
                    >
                        Ezy Travel Insurance
                    </Typography>
                </Box>
            </DialogTitle>

            <Divider />

            <DialogContent
                sx={{
                    py: 4,
                }}
            >
                <Stack spacing={4}>
                    <Box>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                mb: 2,
                            }}
                        >
                            Destination Details
                        </Typography>

                        <Grid container spacing={2}>
                            <Grid size={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Destination"
                                    value={formData.destinationCountry}
                                    disabled={isLoadingDestinations}
                                    onChange={(e) =>
                                        handleChange(
                                            "destinationCountry",
                                            e.target.value,
                                        )
                                    }
                                >
                                    {Array.isArray(destinations) &&
                                        destinations.map(
                                            (destination: Destination) => (
                                                <MenuItem
                                                    key={destination.id}
                                                    value={destination.name}
                                                >
                                                    {destination.name}
                                                </MenuItem>
                                            ),
                                        )}
                                </TextField>
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                mb: 2,
                            }}
                        >
                            Choose Policy
                        </Typography>

                        {hasActiveLongTermPolicy && (
                            <Alert
                                severity="success"
                                sx={{
                                    mb: 2,
                                    borderRadius: 2,
                                }}
                            >
                                You have an active long-term policy:{" "}
                                <strong>{activeUserPolicy.policy.name}</strong>.
                                This policy will be automatically applied to your trip.
                                Selecting a short-term policy below is optional.
                            </Alert>
                        )}

                        {!hasActiveLongTermPolicy && (
                            <Alert
                                severity="info"
                                sx={{
                                    mb: 2,
                                    borderRadius: 2,
                                }}
                            >
                                Choose carefully. Once the trip is created, the
                                selected policy and premium amount cannot be changed
                                for that trip.
                            </Alert>
                        )}

                        <TextField
                            select
                            fullWidth
                            label={hasActiveLongTermPolicy ? "Optional Short-term Policy (for trip-specific coverage)" : "Policy"}
                            value={formData.policyId}
                            disabled={isLoadingPolicies}
                            onChange={(e) =>
                                handleChange("policyId", e.target.value)
                            }
                            helperText={hasActiveLongTermPolicy ? "Leave empty to use your active long-term policy" : ""}
                        >
                            <MenuItem value="">
                                {hasActiveLongTermPolicy
                                    ? "Use active long-term policy"
                                    : "Select a policy"}
                            </MenuItem>
                            {policies
                                .filter((policy: Policy) => policy.policyType === 'ONE_TIME_TRIP')
                                .map((policy: Policy) => (
                                <MenuItem key={policy.id} value={policy.id}>
                                    {policy.name} - Premium{" "}
                                    {formatMoney(
                                        policy.premiumAmount,
                                        policy.currency,
                                    )}{" "}
                                    / Cover{" "}
                                    {formatMoney(
                                        policy.coverageAmount,
                                        policy.currency,
                                    )}
                                </MenuItem>
                            ))}
                        </TextField>

                        {selectedPolicy && (
                            <Box
                                sx={{
                                    mt: 2,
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
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Policy
                                    </Typography>
                                    <Typography
                                        sx={{
                                            fontWeight: 700,
                                        }}
                                    >
                                        {selectedPolicy.name}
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
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Estimated Premium
                                    </Typography>
                                    <Typography
                                        sx={{
                                            fontWeight: 700,
                                        }}
                                    >
                                        {formatMoney(
                                            estimatedPremium ||
                                                selectedPolicy.premiumAmount,
                                            selectedPolicy.currency,
                                        )}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ mt: 0.5, display: "block" }}
                                    >
                                        {tripDays || 0} days • {totalMembers}{" "}
                                        members
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        bgcolor: "#f7fff8",
                                        border: "1px solid #cfe8d2",
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Coverage
                                    </Typography>
                                    <Typography
                                        sx={{
                                            fontWeight: 700,
                                        }}
                                    >
                                        {formatMoney(
                                            selectedPolicy.coverageAmount,
                                            selectedPolicy.currency,
                                        )}
                                    </Typography>
                                </Box>
                            </Box>
                        )}
                    </Box>

                    <Box>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                mb: 2,
                            }}
                        >
                            Travel Dates
                        </Typography>

                        <Grid container spacing={2}>
                            <Grid
                                size={{
                                    xs: 12,
                                    md: 6,
                                }}
                            >
<TextField
                                    fullWidth
                                    type="date"
                                    label="Start Date"
                                    slotProps={{
                                        inputLabel: {
                                            shrink: true,
                                        },
                                        htmlInput: {
                                            min: new Date()
                                                .toISOString()
                                                .split("T")[0],
                                        },
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <CalendarMonthIcon color="action" />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                    value={formData.startDate}
                                    onChange={(e) =>
                                        handleChange(
                                            "startDate",
                                            e.target.value,
                                        )
                                    }
                                />
                            </Grid>

                            <Grid
                                size={{
                                    xs: 12,
                                    md: 6,
                                }}
                            >
<TextField
                                    fullWidth
                                    type="date"
                                    label="End Date"
                                    error={isDateRangeInvalid}
                                    helperText={
                                        isDateRangeInvalid
                                            ? "End date must be after start date"
                                            : ""
                                    }
                                    slotProps={{
                                        inputLabel: {
                                            shrink: true,
                                        },
                                        htmlInput: {
                                            min: formData.startDate || undefined,
                                        },
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <CalendarMonthIcon color="action" />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                    value={formData.endDate}
                                    onChange={(e) =>
                                        handleChange("endDate", e.target.value)
                                    }
                                />
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                mb: 2,
                            }}
                        >
                            Traveler Information
                        </Typography>

                        <Grid container spacing={2}>
                            <Grid
                                size={{
                                    xs: 12,
                                    md: 4,
                                }}
                            >
                                <TextField
                                    fullWidth
                                    label="Primary Traveler Name"
                                    value={formData.primaryTravelerName}
                                    onChange={(e) =>
                                        handleChange(
                                            "primaryTravelerName",
                                            e.target.value,
                                        )
                                    }
                                />
                            </Grid>

                            <Grid
                                size={{
                                    xs: 12,
                                    md: 4,
                                }}
                            >
                                <TextField
                                    fullWidth
                                    label="Primary Traveler Age"
                                    type="number"
                                    value={formData.travelerAge}
                                    onChange={(e) =>
                                        handleChange(
                                            "travelerAge",
                                            e.target.value,
                                        )
                                    }
                                />
                            </Grid>

                            <Grid
                                size={{
                                    xs: 12,
                                    md: 4,
                                }}
                            >
                                <TextField
                                    fullWidth
                                    label="Total Travelers"
                                    type="number"
                                    value={formData.travelers}
                                    onChange={(e) =>
                                        handleChange(
                                            "travelers",
                                            e.target.value,
                                        )
                                    }
                                />
                            </Grid>

                            <Grid
                                size={{
                                    xs: 12,
                                    md: 4,
                                }}
                            >
                                <TextField
                                    select
                                    fullWidth
                                    label="Purpose"
                                    value={formData.purpose}
                                    onChange={(e) =>
                                        handleChange("purpose", e.target.value)
                                    }
                                >
                                    <MenuItem value="LEISURE">Leisure</MenuItem>

                                    <MenuItem value="BUSINESS">
                                        Business
                                    </MenuItem>

                                    <MenuItem value="STUDENT">Student</MenuItem>

                                    <MenuItem value="ADVENTURE">
                                        Adventure
                                    </MenuItem>
                                </TextField>
                            </Grid>
                        </Grid>
                    </Box>

                    <Box>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                mb: 2,
                            }}
                        >
                            Additional Notes
                        </Typography>

                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            placeholder="Any special requirements or travel notes..."
                            value={formData.notes}
                            onChange={(e) =>
                                handleChange("notes", e.target.value)
                            }
                        />
                    </Box>

                    <Box>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                mb: 2,
                            }}
                        >
                            Family / Companion Details
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 1 }}
                        >
                            You can add up to {maxCompanions} companion
                            {maxCompanions === 1 ? "" : "s"}.
                        </Typography>

                        <Grid container spacing={2} sx={{ mb: 2 }}>
                            <Grid size={3}>
                                <TextField
                                    fullWidth
                                    label="First Name"
                                    value={newCompanion.firstName}
                                    onChange={(e) =>
                                        setNewCompanion((p) => ({
                                            ...p,
                                            firstName: e.target.value,
                                        }))
                                    }
                                />
                            </Grid>
                            <Grid size={3}>
                                <TextField
                                    fullWidth
                                    label="Last Name"
                                    value={newCompanion.lastName}
                                    onChange={(e) =>
                                        setNewCompanion((p) => ({
                                            ...p,
                                            lastName: e.target.value,
                                        }))
                                    }
                                />
                            </Grid>
                            <Grid size={2}>
                                <TextField
                                    fullWidth
                                    label="Age"
                                    type="number"
                                    value={newCompanion.age}
                                    onChange={(e) =>
                                        setNewCompanion((p) => ({
                                            ...p,
                                            age: Number(e.target.value),
                                        }))
                                    }
                                />
                            </Grid>
                            <Grid size={2}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Relation"
                                    value={newCompanion.relationship}
                                    onChange={(e) =>
                                        setNewCompanion((p) => ({
                                            ...p,
                                            relationship: e.target.value,
                                        }))
                                    }
                                >
                                    <MenuItem value="SPOUSE">Spouse</MenuItem>
                                    <MenuItem value="CHILD">Child</MenuItem>
                                    <MenuItem value="PARENT">Parent</MenuItem>
                                    <MenuItem value="SIBLING">Sibling</MenuItem>
                                    <MenuItem value="OTHER">Other</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={2}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    disabled={
                                        formData.companions.length >=
                                            maxCompanions || maxCompanions < 1
                                    }
                                    onClick={() => {
                                        if (
                                            newCompanion.firstName &&
                                            newCompanion.lastName &&
                                            newCompanion.age &&
                                            formData.companions.length <
                                                maxCompanions
                                        ) {
                                            setFormData((p) => ({
                                                ...p,
                                                companions: [
                                                    ...p.companions,
                                                    newCompanion,
                                                ],
                                            }));
                                            setNewCompanion({
                                                firstName: "",
                                                lastName: "",
                                                relationship: "",
                                                age: 0,
                                            });
                                        }
                                    }}
                                    sx={{ height: "100%" }}
                                >
                                    Add
                                </Button>
                            </Grid>
                        </Grid>

                        <Stack spacing={1}>
                            {formData.companions.map((c, i) => (
                                <Box
                                    key={i}
                                    sx={{
                                        p: 1,
                                        border: "1px solid #eee",
                                        borderRadius: 1,
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                    }}
                                >
                                    <Typography variant="body2">
                                        {c.firstName} {c.lastName} (
                                        {c.relationship}) - {c.age} years
                                    </Typography>
                                    <Button
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                            setFormData((p) => ({
                                                ...p,
                                                companions: p.companions.filter(
                                                    (_, idx) => idx !== i,
                                                ),
                                            }));
                                        }}
                                    >
                                        Remove
                                    </Button>
                                </Box>
                            ))}
                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 3,
                    py: 3,
                }}
            >
                <Button onClick={closeCreateTrip}>Cancel</Button>

                <Button
                    variant="contained"
                    onClick={() => {
                        handleCreateTrip();
                    }}
                    disabled={
                        createTripMutation.isPending ||
                        isDateRangeInvalid ||
                        (!hasActiveLongTermPolicy && !formData.policyId)
                    }
                    sx={{
                        backgroundColor: "#f0954f",
                        px: 4,
                    }}
                >
                    {createTripMutation.isPending
                        ? "Creating..."
                        : "Create Trip"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default CreateTripDialog;
