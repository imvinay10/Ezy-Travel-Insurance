import { useMemo, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Chip,
    Collapse,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";

import CancelIcon from "@mui/icons-material/Cancel";
import DownloadIcon from "@mui/icons-material/Download";
import EditIcon from "@mui/icons-material/Edit";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import SaveIcon from "@mui/icons-material/Save";

import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";

import {
    useCancelTrip,
    useClaims,
    useMyTrips,
    useUpdateTrip,
} from "../../hooks/trips/trip.hooks";
import { downloadTripPDF } from "../../utils/pdfGenerator";
import ClaimDialog from "./ClaimDialog";
import type { TripFilters } from "./trips.request";

interface TripUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
}

interface Trip {
    id: string;
    destinationCountry: string;
    startDate: string;
    endDate: string;
    travelerAge: number;
    travelers: number;
    purpose: string;
    policyName?: string;
    policyPremiumAmount?: number;
    policyCoverageAmount?: number;
    policyCurrency?: string;
    status: string;
    notes?: string;
    createdAt: string;
    companions?: {
        id: string;
        firstName: string;
        lastName: string;
        relationship: string;
        age: number;
    }[];

    amount?: string;
    amountStatus?: string;
    primaryTravelerName?: string;
    user?: TripUser;
    policyId?: string;
    coolingOffPeriod?: string;
    selectedPolicy?: {
        coolingOffPeriod?: string;
        coolingOffDays?: number;
        coolingOffRefundPercentage?: number;
        refundable?: boolean;
    };
}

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

const getStatusColor = (
    status: string,
): "primary" | "success" | "warning" | "error" | "default" => {
    switch (status) {
        case "PLANNED":
            return "warning";

        case "ACTIVE":
            return "primary";

        case "COMPLETED":
            return "success";

        case "CANCELLED":
            return "error";

        default:
            return "default";
    }
};

function TripRow({ trip }: { trip: Trip }) {
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [showClaimDialog, setShowClaimDialog] = useState(false);
    const [editForm, setEditForm] = useState({
        destinationCountry: trip.destinationCountry,
        startDate: trip.startDate,
        endDate: trip.endDate,
        purpose: trip.purpose,
        notes: trip.notes || "",
        travelers: trip.travelers,
    });

    const cancelMutation = useCancelTrip();
    const updateMutation = useUpdateTrip();
    const { data: tripClaims = [] } = useClaims({ tripId: trip.id });
    const latestClaim = tripClaims[0];
    const claimStatus = latestClaim?.status;

    const coolingOffEnd = useMemo(() => {
        if (trip.selectedPolicy?.coolingOffPeriod) {
            return new Date(trip.selectedPolicy?.coolingOffPeriod);
        }

        const coolingDays = trip.selectedPolicy?.coolingOffDays;
        if (!coolingDays) return null;
        const created = new Date(trip.createdAt);
        const end = new Date(created);
        end.setDate(end.getDate() + coolingDays);
        return end;
    }, [trip.createdAt, trip.selectedPolicy]);

    const isCoolingOffActive = coolingOffEnd
        ? new Date() < coolingOffEnd
        : false;

    const handleDownloadPDF = () => {
        downloadTripPDF({
            trip: {
                id: trip.id,
                destinationCountry: trip.destinationCountry,
                startDate: trip.startDate,
                endDate: trip.endDate,
                travelerAge: trip.travelerAge,
                travelers: trip.travelers,
                purpose: trip.purpose,
                status: trip.status,
                notes: trip.notes,
                createdAt: trip.createdAt,
                primaryTravelerName: trip.primaryTravelerName,
                policyName: trip.policyName,
                policyPremiumAmount: trip.policyPremiumAmount,
                policyCoverageAmount: trip.policyCoverageAmount,
                policyCurrency: trip.policyCurrency,
                companions: trip.companions,
            },
            user: trip.user,
        });
    };

    const handleEdit = () => {
        setEditForm({
            destinationCountry: trip.destinationCountry,
            startDate: trip.startDate,
            endDate: trip.endDate,
            purpose: trip.purpose,
            notes: trip.notes || "",
            travelers: trip.travelers,
        });
        setIsEditing(true);
    };

    const handleSaveEdit = async () => {
        try {
            await updateMutation.mutateAsync({
                id: trip.id,
                payload: editForm,
            });
            setIsEditing(false);
        } catch (err) {
            console.error("Failed to update trip:", err);
        }
    };

    const handleCancel = async () => {
        try {
            await cancelMutation.mutateAsync(trip.id);
            setShowCancelDialog(false);
        } catch (err) {
            console.error("Failed to cancel trip:", err);
        }
    };

    const handleEditChange = (field: string, value: string | number) => {
        setEditForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <>
            <TableRow hover>
                <TableCell width={50}>
                    <IconButton size="small" onClick={() => setOpen(!open)}>
                        {open ? (
                            <KeyboardArrowUpIcon />
                        ) : (
                            <KeyboardArrowDownIcon />
                        )}
                    </IconButton>
                </TableCell>

                <TableCell>{trip.destinationCountry}</TableCell>

                <TableCell>
                    {new Date(trip.startDate).toLocaleDateString()}
                </TableCell>

                <TableCell>
                    {new Date(trip.endDate).toLocaleDateString()}
                </TableCell>

                <TableCell>{trip.purpose}</TableCell>

                <TableCell>{trip.travelers}</TableCell>

                <TableCell>
                    <Chip
                        label={trip.status}
                        color={getStatusColor(trip.status)}
                        size="small"
                    />
                </TableCell>
            </TableRow>

            <TableRow>
                <TableCell
                    colSpan={7}
                    sx={{
                        py: 0,
                        borderBottom: "none",
                    }}
                >
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box
                            sx={{
                                p: 3,
                                bgcolor: "#fafafa",
                            }}
                        >
                            <Typography variant="h6" gutterBottom>
                                Trip Details
                            </Typography>

                            {isCoolingOffActive && trip.status !== "ACTIVE" && (
                                <Alert severity="info" sx={{ mb: 2 }}>
                                    <Typography variant="body2">
                                        <strong>
                                            Cooling-off period active:
                                        </strong>{" "}
                                        You can edit or cancel this trip until{" "}
                                        {coolingOffEnd?.toLocaleDateString() ??
                                            "N/A"}
                                        .
                                        {trip.selectedPolicy?.refundable
                                            ? ` Refund: ${
                                                  trip.selectedPolicy
                                                      .coolingOffRefundPercentage ??
                                                  100
                                              }% of premium upon cancellation.`
                                            : " This policy is non-refundable."}
                                    </Typography>
                                </Alert>
                            )}

                            <Box
                                sx={{
                                    display: "flex",
                                    gap: 1,
                                    mb: 2,
                                    flexWrap: "wrap",
                                }}
                            >
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleDownloadPDF}
                                >
                                    Download PDF
                                </Button>

                                {isCoolingOffActive &&
                                    trip.status !== "CANCELLED" &&
                                    trip.status !== "ACTIVE" &&
                                    !isEditing && (
                                        <>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                startIcon={<EditIcon />}
                                                onClick={handleEdit}
                                                color="primary"
                                            >
                                                Edit Trip
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                startIcon={<CancelIcon />}
                                                onClick={() =>
                                                    setShowCancelDialog(true)
                                                }
                                                color="error"
                                            >
                                                Cancel Trip
                                            </Button>
                                        </>
                                    )}

                                {trip.status === "ACTIVE" && !isEditing && (
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        startIcon={<MonetizationOnIcon />}
                                        onClick={() => setShowClaimDialog(true)}
                                        color="secondary"
                                    >
                                        Claim Insurance
                                    </Button>
                                )}

                                {isEditing && (
                                    <Button
                                        variant="contained"
                                        size="small"
                                        startIcon={<SaveIcon />}
                                        onClick={handleSaveEdit}
                                        disabled={updateMutation.isPending}
                                        sx={{ bgcolor: "#f0954f" }}
                                    >
                                        {updateMutation.isPending
                                            ? "Saving..."
                                            : "Save Changes"}
                                    </Button>
                                )}
                            </Box>

                            {isEditing ? (
                                <Stack spacing={2} sx={{ mt: 2 }}>
                                    <TextField
                                        fullWidth
                                        label="Destination Country"
                                        value={editForm.destinationCountry}
                                        onChange={(e) =>
                                            handleEditChange(
                                                "destinationCountry",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Stack direction="row" spacing={2}>
                                        <TextField
                                            fullWidth
                                            label="Start Date"
                                            type="date"
                                            value={editForm.startDate}
                                            onChange={(e) =>
                                                handleEditChange(
                                                    "startDate",
                                                    e.target.value,
                                                )
                                            }
                                            slotProps={{
                                                inputLabel: { shrink: true },
                                            }}
                                        />
                                        <TextField
                                            fullWidth
                                            label="End Date"
                                            type="date"
                                            value={editForm.endDate}
                                            onChange={(e) =>
                                                handleEditChange(
                                                    "endDate",
                                                    e.target.value,
                                                )
                                            }
                                            slotProps={{
                                                inputLabel: { shrink: true },
                                            }}
                                        />
                                    </Stack>
                                    <TextField
                                        fullWidth
                                        label="Purpose"
                                        value={editForm.purpose}
                                        onChange={(e) =>
                                            handleEditChange(
                                                "purpose",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <TextField
                                        fullWidth
                                        label="Notes"
                                        multiline
                                        rows={2}
                                        value={editForm.notes}
                                        onChange={(e) =>
                                            handleEditChange(
                                                "notes",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <TextField
                                        fullWidth
                                        label="Travelers"
                                        type="number"
                                        value={editForm.travelers}
                                        onChange={(e) =>
                                            handleEditChange(
                                                "travelers",
                                                Number(e.target.value),
                                            )
                                        }
                                        slotProps={{
                                            input: { inputProps: { min: 1 } },
                                        }}
                                    />
                                </Stack>
                            ) : (
                                <>
                                    <Typography>
                                        <strong>Destination:</strong>{" "}
                                        {trip.destinationCountry}
                                    </Typography>
                                    <Typography>
                                        <strong>Traveler:</strong>{" "}
                                        {trip.primaryTravelerName}
                                    </Typography>
                                    <Typography>
                                        <strong>Traveler Age:</strong>{" "}
                                        {trip.travelerAge}
                                    </Typography>

                                    {coolingOffEnd && (
                                        <Typography>
                                            <strong>
                                                Cooling-off period ends:
                                            </strong>{" "}
                                            {coolingOffEnd.toLocaleDateString()}
                                        </Typography>
                                    )}

                                    <Typography>
                                        <strong>Number of Travelers:</strong>{" "}
                                        {trip.travelers}
                                    </Typography>

                                    <Typography>
                                        <strong>Purpose:</strong> {trip.purpose}
                                    </Typography>

                                    {trip.policyName && (
                                        <>
                                            <Typography>
                                                <strong>Premium Amount:</strong>{" "}
                                                {formatMoney(
                                                    Number(trip.amount),
                                                    trip.policyCurrency,
                                                )}
                                            </Typography>

                                            <Typography>
                                                <strong>Payment Status:</strong>{" "}
                                                <Chip
                                                    size="small"
                                                    label={trip.amountStatus}
                                                    color={
                                                        trip.amountStatus ===
                                                        "PAID"
                                                            ? "success"
                                                            : "warning"
                                                    }
                                                />
                                            </Typography>
                                            <Typography>
                                                <strong>Coverage:</strong>{" "}
                                                {formatMoney(
                                                    trip.policyCoverageAmount,
                                                    trip.policyCurrency,
                                                )}
                                            </Typography>
                                        </>
                                    )}

                                    {claimStatus && (
                                        <>
                                            <Typography>
                                                <strong>Claim Status:</strong>{" "}
                                                <Chip
                                                    size="small"
                                                    label={claimStatus}
                                                    color={
                                                        claimStatus ===
                                                        "APPROVED"
                                                            ? "success"
                                                            : claimStatus ===
                                                                "REJECTED"
                                                              ? "error"
                                                              : "warning"
                                                    }
                                                />
                                            </Typography>
                                            {latestClaim?.status ===
                                                "APPROVED" &&
                                                latestClaim?.approvedAmount && (
                                                    <Typography>
                                                        <strong>
                                                            Approved Amount:
                                                        </strong>{" "}
                                                        ₹
                                                        {Number(
                                                            latestClaim.approvedAmount,
                                                        ).toLocaleString()}
                                                    </Typography>
                                                )}
                                            {latestClaim?.status ===
                                                "APPROVED" &&
                                                latestClaim?.adminNotes && (
                                                    <Typography>
                                                        <strong>
                                                            Admin Explanation:
                                                        </strong>{" "}
                                                        {latestClaim.adminNotes}
                                                    </Typography>
                                                )}
                                            {latestClaim?.status ===
                                                "REJECTED" &&
                                                latestClaim?.rejectionReason && (
                                                    <Typography>
                                                        <strong>
                                                            Rejection Reason:
                                                        </strong>{" "}
                                                        {
                                                            latestClaim.rejectionReason
                                                        }
                                                    </Typography>
                                                )}
                                            {latestClaim?.decisionDate && (
                                                <Typography>
                                                    <strong>
                                                        Decision Date:
                                                    </strong>{" "}
                                                    {new Date(
                                                        latestClaim.decisionDate,
                                                    ).toLocaleDateString()}
                                                </Typography>
                                            )}
                                        </>
                                    )}

                                    <Typography>
                                        <strong>Start Date:</strong>{" "}
                                        {new Date(
                                            trip.startDate,
                                        ).toLocaleDateString()}
                                    </Typography>

                                    <Typography>
                                        <strong>End Date:</strong>{" "}
                                        {new Date(
                                            trip.endDate,
                                        ).toLocaleDateString()}
                                    </Typography>

                                    <Typography>
                                        <strong>Created:</strong>{" "}
                                        {new Date(
                                            trip.createdAt,
                                        ).toLocaleDateString()}
                                    </Typography>

                                    {trip?.companions &&
                                        trip.companions.length > 0 && (
                                            <>
                                                <Typography
                                                    variant="subtitle1"
                                                    sx={{
                                                        mt: 2,
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    Companions
                                                </Typography>

                                                {trip.companions.map(
                                                    (companion) => (
                                                        <Typography
                                                            key={companion.id}
                                                        >
                                                            •{" "}
                                                            {
                                                                companion.firstName
                                                            }{" "}
                                                            {companion.lastName}
                                                            {" - "}
                                                            {
                                                                companion.relationship
                                                            }
                                                            {" - "}
                                                            {companion.age}{" "}
                                                            years
                                                        </Typography>
                                                    ),
                                                )}
                                            </>
                                        )}

                                    {trip.notes && (
                                        <Typography
                                            sx={{
                                                mt: 2,
                                            }}
                                        >
                                            <strong>Notes:</strong> {trip.notes}
                                        </Typography>
                                    )}
                                </>
                            )}
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>

            <Dialog
                open={showCancelDialog}
                onClose={() => setShowCancelDialog(false)}
            >
                <DialogTitle>Cancel Trip</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to cancel this trip to{" "}
                        <strong>{trip.destinationCountry}</strong>?
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1 }}
                    >
                        This action cannot be undone. You will receive a refund
                        based on the policy's cooling-off terms.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowCancelDialog(false)}>
                        Keep Trip
                    </Button>
                    <Button
                        onClick={handleCancel}
                        color="error"
                        variant="contained"
                        disabled={cancelMutation.isPending}
                    >
                        {cancelMutation.isPending
                            ? "Cancelling..."
                            : "Yes, Cancel Trip"}
                    </Button>
                </DialogActions>
            </Dialog>

            <ClaimDialog
                open={showClaimDialog}
                onClose={() => setShowClaimDialog(false)}
                tripId={trip.id}
            />
        </>
    );
}

interface UserTripsTableProps {
    filters?: TripFilters;
    emptyMessage?: string;
}

function UserTripsTable({
    filters,
    emptyMessage = "No trips found.",
}: UserTripsTableProps) {
    const { data: trips = [], isLoading, error } = useMyTrips(filters);

    if (isLoading) {
        return (
            <Paper
                sx={{
                    p: 4,
                    textAlign: "center",
                    borderRadius: 2,
                }}
            >
                <Typography>Loading trips...</Typography>
            </Paper>
        );
    }

    if (error) {
        return (
            <Paper
                sx={{
                    p: 4,
                    textAlign: "center",
                    borderRadius: 2,
                }}
            >
                <Typography color="error">Failed to load trips</Typography>
            </Paper>
        );
    }

    if (!trips.length) {
        return (
            <Paper
                sx={{
                    p: 4,
                    textAlign: "center",
                    borderRadius: 2,
                    bgcolor: "#fffaf5",
                    border: "1px dashed #efc39f",
                }}
            >
                <Typography
                    sx={{
                        fontWeight: 600,
                    }}
                >
                    {emptyMessage}
                </Typography>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        mt: 0.5,
                    }}
                >
                    Try another trip view or plan a new trip.
                </Typography>
            </Paper>
        );
    }

    return (
        <TableContainer
            component={Paper}
            sx={{
                borderRadius: 2,
                border: "1px solid #f1e4da",
                overflow: "hidden",
            }}
        >
            <Table>
                <TableHead
                    sx={{
                        bgcolor: "#fff7f0",
                    }}
                >
                    <TableRow>
                        <TableCell />
                        <TableCell>Destination</TableCell>
                        <TableCell>Start Date</TableCell>
                        <TableCell>End Date</TableCell>
                        <TableCell>Purpose</TableCell>
                        <TableCell>Travelers</TableCell>
                        <TableCell>Status</TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {trips.map((trip: Trip) => (
                        <TripRow key={trip.id} trip={trip} />
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default UserTripsTable;
