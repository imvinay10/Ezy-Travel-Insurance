import { useMemo, useState } from "react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";

import { Button, ToggleButton, ToggleButtonGroup } from "@mui/material";
import AppHeader from "../../components/layout/AppHeader";
import RecentPolicies from "../../components/recentPolicies/RecentPolicies";
import StatsCards from "../../components/StatsCard/StatsCard";
import CreateTripDialog from "../../components/trips/CreateTripDialog";
import LongTermPolicyDialog from "../../components/policies/LongTermPolicyDialog";
import type { TripFilters } from "../../components/trips/trips.request";
import UserTripsTable from "../../components/trips/UserTripsTable";
import UpcomingTrips from "../../components/UpcomingTrips/UpcomingTrips";
import { useAuthStore } from "../../store/authStore/authModal.store";
import { useDialogStore } from "../../store/dialog.store";

type TripView = "upcomingTrips" | "allTrips" | "pastTrips";

const tripViewOptions: {
    label: string;
    value: TripView;
}[] = [
    {
        label: "Upcoming Trips",
        value: "upcomingTrips",
    },
    {
        label: "All Trips",
        value: "allTrips",
    },
    {
        label: "Past Trips",
        value: "pastTrips",
    },
];

const formatDateForApi = (date: Date) => {
    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000,
    );

    return localDate.toISOString().split("T")[0];
};

function UserDashboard() {
    const [selectedTripView, setSelectedTripView] =
        useState<TripView>("upcomingTrips");
    const { user } = useAuthStore();

    const openCreateTrip = useDialogStore((state) => state.openCreateTrip);
    const openBuyPolicy = useDialogStore((state) => state.openBuyPolicy);

    const tripFilters = useMemo<TripFilters>(() => {
        const today = new Date();
        const yesterday = new Date(today);

        yesterday.setDate(today.getDate() - 1);

        if (selectedTripView === "upcomingTrips") {
            return {
                startDateFrom: formatDateForApi(today),
            };
        }

        if (selectedTripView === "pastTrips") {
            return {
                endDateTo: formatDateForApi(yesterday),
            };
        }

        return {};
    }, [selectedTripView]);

    const selectedTripLabel =
        tripViewOptions.find((option) => option.value === selectedTripView)
            ?.label ?? "Trips";

    return (
        <>
            <AppHeader />

            <CreateTripDialog />
            <LongTermPolicyDialog />

            <Box
                sx={{
                    p: 4,
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 3,
                    }}
                >
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 700,
                        }}
                    >
                        Welcome Back 👋, {(user as { firstName?: string })?.firstName ?? "User"}
                        {/* <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 500,
                                alignItems: "flex-start",
                            }}
                        >
                            {role}
                        </Typography> */}
                    </Typography>

                    <Stack direction="row" spacing={2}>
                        <Button
                            variant="outlined"
                            onClick={openBuyPolicy}
                            sx={{
                                borderColor: "#f0954f",
                                color: "#f0954f",
                            }}
                        >
                            Buy Long-Term Policy
                        </Button>
                        <Button
                            variant="contained"
                            onClick={openCreateTrip}
                            sx={{
                                backgroundColor: "#f0954f",
                            }}
                        >
                            Plan New Trip
                        </Button>
                    </Stack>
                </Box>

                <Box
                    sx={{
                        mt: 4,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: {
                                xs: "stretch",
                                sm: "center",
                            },
                            flexDirection: {
                                xs: "column",
                                sm: "row",
                            },
                            gap: 2,
                            mb: 2,
                        }}
                    >
                        <Box>
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 600,
                                }}
                            >
                                My Trips
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Showing {selectedTripLabel.toLowerCase()}
                            </Typography>
                        </Box>

                        <ToggleButtonGroup
                            exclusive
                            size="small"
                            value={selectedTripView}
                            onChange={(_, nextTripView: TripView | null) => {
                                if (nextTripView) {
                                    setSelectedTripView(nextTripView);
                                }
                            }}
                            sx={{
                                alignSelf: {
                                    xs: "stretch",
                                    sm: "center",
                                },
                                bgcolor: "#fff7f0",
                                border: "1px solid #f2d5bf",
                                borderRadius: 2,
                                p: 0.5,
                                "& .MuiToggleButton-root": {
                                    flex: {
                                        xs: 1,
                                        sm: "initial",
                                    },
                                    border: 0,
                                    borderRadius: "8px !important",
                                    color: "#6f4b32",
                                    px: 2,
                                    py: 0.8,
                                    textTransform: "none",
                                    fontWeight: 600,
                                },
                                "& .Mui-selected": {
                                    bgcolor: "#f0954f !important",
                                    color: "#fff !important",
                                },
                            }}
                        >
                            {tripViewOptions.map((option) => (
                                <ToggleButton
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </ToggleButton>
                            ))}
                        </ToggleButtonGroup>
                    </Box>

                    <UserTripsTable
                        filters={tripFilters}
                        emptyMessage={`No ${selectedTripLabel.toLowerCase()} found.`}
                    />
                </Box>
                <Box
                    sx={{
                        mt: 4,
                    }}
                >
                    <StatsCards />
                </Box>
                <Box
                    sx={{
                        mt: 4,
                    }}
                >
                    <UpcomingTrips />
                </Box>

                <Box
                    sx={{
                        mt: 4,
                    }}
                >
                    <RecentPolicies />
                </Box>
            </Box>
        </>
    );
}

export default UserDashboard;
