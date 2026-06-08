import { Card, CardContent, Chip, Stack, Typography } from "@mui/material";

import { useMyTrips } from "../../hooks/trips/trip.hooks";

function UpcomingTrips() {
    const { data: trips = [], isLoading } = useMyTrips();

    const upcomingTrips = trips
        .filter((trip: any) => {
            const startDate = new Date(trip.startDate);
            const isFutureTrip =
                !Number.isNaN(startDate.getTime()) && startDate >= new Date();
            return trip.status === "PLANNED" || isFutureTrip;
        })
        .slice(0, 5);

    return (
        <Card>
            <CardContent>
                <Typography
                    variant="h6"
                    sx={{
                        fontWeight: 600,
                        mb: 2,
                    }}
                >
                    Upcoming Trips
                </Typography>

                {isLoading && (
                    <Typography color="text.secondary">
                        Loading upcoming trips...
                    </Typography>
                )}

                {!isLoading && !upcomingTrips.length && (
                    <Typography color="text.secondary">
                        No upcoming trips found.
                    </Typography>
                )}

                {!isLoading && Boolean(upcomingTrips.length) && (
                    <Stack spacing={2}>
                        {upcomingTrips.map((trip: any) => (
                            <Stack
                                key={trip.id}
                                direction="row"
                                sx={{
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 1,
                                }}
                            >
                                <Stack sx={{ minWidth: 0 }}>
                                    <Typography sx={{ fontWeight: 600 }}>
                                        {trip.destinationCountry}
                                    </Typography>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {new Date(
                                            trip.startDate,
                                        ).toLocaleDateString("en-IN")}{" "}
                                        -{" "}
                                        {new Date(
                                            trip.endDate,
                                        ).toLocaleDateString("en-IN")}
                                    </Typography>
                                </Stack>

                                <Chip
                                    label={trip.status || "PLANNED"}
                                    color="success"
                                />
                            </Stack>
                        ))}
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
}

export default UpcomingTrips;
