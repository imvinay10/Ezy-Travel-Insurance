import {
    Alert,
    Box,
    Chip,
    Grid,
    Paper,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { StatCard } from "../../../components/admin/StatCard";
import {
    useAdminStats,
    useAdminTrips,
    useAdminUsers,
} from "../../../hooks/admin/useAdminData";

const formatMoney = (value: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(value);

export default function AdminDashboardPage() {
    const {
        data: stats,
        isLoading: statsLoading,
        error: statsError,
    } = useAdminStats();
    const { data: trips = [], isLoading: tripsLoading } = useAdminTrips();
    const { data: users = [], isLoading: usersLoading } = useAdminUsers();

    return (
        <Stack spacing={3}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Admin Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary">
                Monitor policy performance, users, trips and revenue from one
                place.
            </Typography>
            {statsError && (
                <Alert severity="error">
                    Unable to load dashboard metrics.
                </Alert>
            )}
            <Grid container spacing={3}>
                {[
                    ["Total Users", stats?.totalUsers ?? 0, "Active accounts"],
                    ["Total Trips", stats?.totalTrips ?? 0, "Booked journeys"],
                    [
                        "Active Policies",
                        stats?.activePolicies ?? 0,
                        "Live product lines",
                    ],
                    [
                        "Revenue",
                        formatMoney(stats?.revenue ?? 0),
                        "Monthly run-rate",
                    ],
                    [
                        "Pending Payments",
                        stats?.pendingPayments ?? 0,
                        "Awaiting settlement",
                    ],
                    [
                        "Completed Trips",
                        stats?.completedTrips ?? 0,
                        "Closed trips",
                    ],
                ].map(([title, value, subtitle]) => (
                    <Grid key={title as string} size={{ xs: 12, sm: 6, lg: 4 }}>
                        {statsLoading ? (
                            <Skeleton variant="rounded" height={120} />
                        ) : (
                            <StatCard
                                title={title as string}
                                value={value as string | number}
                                subtitle={subtitle as string}
                            />
                        )}
                    </Grid>
                ))}
            </Grid>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, lg: 8 }}>
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Recent Trips
                        </Typography>
                        {tripsLoading ? (
                            <Skeleton variant="rounded" height={160} />
                        ) : (
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Destination</TableCell>
                                        <TableCell>User</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Amount</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {trips.slice(0, 4).map((trip: any) => (
<TableRow key={trip.id}>
                                            <TableCell>
                                                {trip.destination}
                                            </TableCell>
                                            <TableCell>
                                                {trip.user?.firstName
                                                    ? `${trip.user.firstName} ${trip.user.lastName}`
                                                    : trip.user}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={trip.status}
                                                    color={
                                                        trip.status === "APPROVED" ||
                                                        trip.status === "ACTIVE"
                                                            ? "success"
                                                            : "warning"
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {formatMoney(trip.amount)}
                                            </TableCell>
                                        </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, lg: 4 }}>
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Recent Users
                        </Typography>
                        {usersLoading ? (
                            <Skeleton variant="rounded" height={160} />
                        ) : (
                            users.slice(0, 4).map((user: any) => (
                                <Box
                                    key={user.id}
                                    sx={{
                                        borderBottom: "1px solid #f5f5f5",
                                        py: 1.5,
                                    }}
                                >
<Typography sx={{ fontWeight: 700 }}>
                                            {user.firstName} {user.lastName}
                                        </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {user.email}
                                    </Typography>
                                </Box>
                            ))
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Stack>
    );
}
