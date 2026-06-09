import DownloadIcon from "@mui/icons-material/Download";
import {
    Alert,
    Chip,
    IconButton,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import moment from "moment";
import { useMemo, useState } from "react";
import { useAdminTrips } from "../../../hooks/admin/useAdminData";
import { useUpdateTripPaymentStatus } from "../../../hooks/admin/useAdminTripMutations";
import { downloadTripPDF } from "../../../utils/pdfGenerator";

export default function AdminTripsPage() {
    const { data: trips = [], isLoading, error } = useAdminTrips();
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const updatePaymentStatusMutation = useUpdateTripPaymentStatus();

    const handlePaymentStatusChange = (id: string, amountStatus: string) => {
        updatePaymentStatusMutation.mutate({
            id,
            amountStatus: amountStatus as "PENDING" | "PAID" | "OVERDUE",
        });
    };

    const filteredTrips = useMemo(
        () =>
            trips.filter(
                (trip: any) =>
                    (status === "ALL" || trip.status === status) &&
                    `${trip.destination} ${(trip.user?.firstName || "") + " " + (trip.user?.lastName || trip.user || "")}`
                        .toLowerCase()
                        .includes(search.toLowerCase()),
            ),
        [trips, search, status],
    );

    return (
        <Stack spacing={3}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Trips
            </Typography>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    sx={{ mb: 2 }}
                >
                    <TextField
                        label="Search trips"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        fullWidth
                    />
                    <Select
                        size="small"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        sx={{ minWidth: 140 }}
                    >
                        <MenuItem value="ALL">All Statuses</MenuItem>
                        <MenuItem value="PLANNED">Planned</MenuItem>
                        <MenuItem value="APPROVED">Approved</MenuItem>
                        <MenuItem value="ACTIVE">Active</MenuItem>
                    </Select>
                </Stack>
                {error && <Alert severity="error">Unable to load trips.</Alert>}
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Destination</TableCell>
                            <TableCell>User</TableCell>
                            <TableCell>Dates</TableCell>
                            <TableCell>Travelers</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Amount</TableCell>
                            <TableCell>Payment</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredTrips.map((trip: any) => (
                            <TableRow key={trip.id}>
                                <TableCell>{trip.destination}</TableCell>
                                <TableCell>
                                    {trip.user?.firstName
                                        ? `${trip.user.firstName} ${trip.user.lastName}`
                                        : trip.user}
                                    {trip.user?.email && (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            {trip.user.email}
                                        </Typography>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {moment(trip.startDate).format(
                                        "DD-MM-YYYY",
                                    )}{" "}
                                    →{" "}
                                    {moment(trip.endDate).format("DD-MM-YYYY")}
                                </TableCell>
                                <TableCell>{trip.travelers}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={trip.status}
                                        color={
                                            trip.status === "APPROVED" ||
                                            trip.status === "ACTIVE"
                                                ? "success"
                                                : "warning"
                                        }
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>{trip.amount}</TableCell>
                                <TableCell>
                                    <Select
                                        size="small"
                                        value={trip.amountStatus || "PENDING"}
                                        onChange={(e) =>
                                            handlePaymentStatusChange(
                                                trip.id,
                                                e.target.value,
                                            )
                                        }
                                        sx={{ minWidth: 110 }}
                                    >
                                        <MenuItem value="PENDING">
                                            Pending
                                        </MenuItem>
                                        <MenuItem value="PAID">Paid</MenuItem>
                                        <MenuItem value="OVERDUE">
                                            Overdue
                                        </MenuItem>
                                    </Select>
                                </TableCell>
                                <TableCell>
                                    <IconButton
                                        size="small"
                                        onClick={() =>
                                            downloadTripPDF({
                                                trip: {
                                                    id: trip.id,
                                                    destinationCountry:
                                                        trip.destination,
                                                    startDate: trip.startDate,
                                                    endDate: trip.endDate,
                                                    travelers: trip.travelers,
                                                    status: trip.status,
                                                    createdAt: trip.createdAt,
                                                    user: trip.user,
                                                    ...trip.tripDetails,
                                                },
                                                user: trip.user,
                                            })
                                        }
                                    >
                                        <DownloadIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!isLoading && !filteredTrips.length && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                        No trips found.
                    </Typography>
                )}
            </Paper>
        </Stack>
    );
}
