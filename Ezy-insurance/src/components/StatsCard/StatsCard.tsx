import { Card, CardContent, Grid, Typography } from "@mui/material";

import { useMyTrips } from "../../hooks/trips/trip.hooks";

interface DashboardTrip {
    travelers?: number;
    status?: string;
    policyName?: string;
    policyPremiumAmount?: number;
}

const formatMoney = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount);

function StatsCards() {
    const { data: trips = [] } = useMyTrips();

    const activeTripCount = trips.filter(
        (trip: DashboardTrip) => trip.status === "PLANNED",
    ).length;

    const travelerCount = trips.reduce(
        (total: number, trip: DashboardTrip) =>
            total + Number(trip.travelers ?? 0),
        0,
    );

    const policyCount = trips.filter((trip: DashboardTrip) =>
        Boolean(trip.policyName),
    ).length;

    const premiumPaid = trips.reduce(
        (total: number, trip: DashboardTrip) =>
            total + Number(trip.policyPremiumAmount ?? 0),
        0,
    );

    const stats = [
        {
            title: "Active Trips",
            value: activeTripCount,
        },
        {
            title: "Travelers",
            value: travelerCount,
        },
        {
            title: "Policies",
            value: policyCount,
        },
        {
            title: "Premium Amount",
            value: formatMoney(premiumPaid),
        },
    ];

    return (
        <Grid container spacing={3}>
            {stats.map((item) => (
                <Grid size={{ xs: 12, md: 3 }} key={item.title}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary">
                                {item.title}
                            </Typography>

                            <Typography
                                variant="h4"
                                sx={{
                                    fontWeight: 700,
                                }}
                            >
                                {item.value}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
}

export default StatsCards;
