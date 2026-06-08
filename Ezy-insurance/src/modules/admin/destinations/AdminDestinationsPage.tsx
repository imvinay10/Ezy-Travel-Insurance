import {
    Box,
    Button,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { useAdminDestinations } from "../../../hooks/admin/useAdminData";

export default function AdminDestinationsPage() {
    const { data: destinations = [], isLoading } = useAdminDestinations();

    return (
        <Stack spacing={3}>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", md: "center" },
                }}
            >
                <div>
                    <Typography variant="h4" sx={{ fontWeight: 800 }}>
                        Destinations
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Keep destination recommendations and risk profiles up to
                        date.
                    </Typography>
                </div>
                <Button variant="contained" sx={{ bgcolor: "#f0954f" }}>
                    Add Destination
                </Button>
            </Box>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Code</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {destinations.map((destination: any) => (
                            <TableRow key={destination.id}>
                                <TableCell>{destination.name}</TableCell>
                                <TableCell>{destination.status}</TableCell>
                                <TableCell>{destination.code}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!isLoading && !destinations.length && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                        No destinations found.
                    </Typography>
                )}
            </Paper>
        </Stack>
    );
}
