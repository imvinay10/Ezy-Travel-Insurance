import { useState } from "react";

import {
    Box,
    Button,
    Chip,
    Collapse,
    IconButton,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";

import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import DownloadIcon from "@mui/icons-material/Download";

import { downloadTripPDF } from "../../utils/pdfGenerator";
import { useMyTrips } from "../../hooks/trips/trip.hooks";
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

                            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleDownloadPDF}
                                >
                                    Download PDF
                                </Button>
                            </Box>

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
                                                trip.amountStatus === "PAID"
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

                            <Typography>
                                <strong>Start Date:</strong>{" "}
                                {new Date(trip.startDate).toLocaleDateString()}
                            </Typography>

                            <Typography>
                                <strong>End Date:</strong>{" "}
                                {new Date(trip.endDate).toLocaleDateString()}
                            </Typography>

                            <Typography>
                                <strong>Created:</strong>{" "}
                                {new Date(trip.createdAt).toLocaleDateString()}
                            </Typography>

                            {trip?.companions && trip.companions.length > 0 && (
                                <>
                                    <Typography
                                        variant="subtitle1"
                                        sx={{ mt: 2, fontWeight: 600 }}
                                    >
                                        Companions
                                    </Typography>

                                    {trip.companions.map((companion) => (
                                        <Typography key={companion.id}>
                                            • {companion.firstName}{" "}
                                            {companion.lastName}
                                            {" - "}
                                            {companion.relationship}
                                            {" - "}
                                            {companion.age} years
                                        </Typography>
                                    ))}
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

                            <Typography
                                variant="h6"
                                gutterBottom
                                sx={{ mt: 3 }}
                            >
                                <Button variant="contained" size="small">
                                    Claim Policy
                                </Button>
                            </Typography>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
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