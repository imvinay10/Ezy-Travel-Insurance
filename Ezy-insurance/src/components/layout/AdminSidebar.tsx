import {
    Box,
    Divider,
    List,
    ListItemButton,
    ListItemText,
    Stack,
    Typography,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";

const items = [
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "Users", path: "/admin/users" },
    { label: "Trips", path: "/admin/trips" },
    { label: "Policies", path: "/admin/policies" },
    { label: "Destinations", path: "/admin/destinations" },
    { label: "Payments", path: "/admin/payments" },
    { label: "Claims", path: "/admin/claims" },
    { label: "Analytics", path: "/admin/analytics" },
];

export default function AdminSidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <Box
            sx={{
                width: 280,
                borderRight: "1px solid #f0f0f0",
                minHeight: "100vh",
                bgcolor: "#fff",
            }}
        >
            <Stack spacing={2} sx={{ p: 3 }}>
                <Typography
                    variant="h6"
                    sx={{ fontWeight: 800, color: "#f0954f" }}
                >
                    Admin Panel
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Insurance operations & reporting
                </Typography>
            </Stack>
            <Divider />
            <List>
                {items.map((item) => (
                    <ListItemButton
                        key={item.path}
                        selected={location.pathname === item.path}
                        onClick={() => navigate(item.path)}
                        sx={{ mx: 1, borderRadius: 2 }}
                    >
                        <ListItemText primary={item.label} />
                    </ListItemButton>
                ))}
            </List>
        </Box>
    );
}
