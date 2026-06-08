import { Paper, Stack, Typography } from "@mui/material";

export default function AdminAnalyticsPage() {
    return (
        <Stack
            sx={{
                justifyContent: "center",
                alignItems: "center",
                minHeight: "70vh",
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    p: 6,
                    borderRadius: 4,
                    textAlign: "center",
                    border: "1px dashed #f0954f",
                    backgroundColor: "#fffaf5",
                    maxWidth: 500,
                }}
            >
                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 800,
                        color: "#f0954f",
                        mb: 2,
                    }}
                >
                    📊 Upcoming Analytics
                </Typography>

                <Typography variant="body1" color="text.secondary">
                    Analytics dashboard is currently under development. Revenue
                    insights, trip statistics, policy performance, user growth,
                    and business reports will be available soon.
                </Typography>
            </Paper>
        </Stack>
    );
}