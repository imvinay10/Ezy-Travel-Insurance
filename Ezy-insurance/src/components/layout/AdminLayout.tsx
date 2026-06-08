import { Box, CssBaseline } from "@mui/material";
import AdminSidebar from "./AdminSidebar";
import AppHeader from "./AppHeader";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#fffaf5" }}>
            <CssBaseline />
            <AppHeader />
            <Box sx={{ display: "flex" }}>
                <AdminSidebar />
                <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 } }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
