import { Card, CardContent, Stack, Typography } from "@mui/material";

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
}

export function StatCard({ title, value, subtitle }: StatCardProps) {
    return (
        <Card
            sx={{
                borderRadius: 3,
                boxShadow: "0 8px 24px rgba(240,149,79,0.12)",
            }}
        >
            <CardContent>
                <Stack spacing={1}>
                    <Typography variant="body2" color="text.secondary">
                        {title}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>
                        {value}
                    </Typography>
                    {subtitle && (
                        <Typography variant="caption" color="text.secondary">
                            {subtitle}
                        </Typography>
                    )}
                </Stack>
            </CardContent>
        </Card>
    );
}
