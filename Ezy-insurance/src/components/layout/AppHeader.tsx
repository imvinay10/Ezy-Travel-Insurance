import {
    AppBar,
    Avatar,
    Box,
    Button,
    IconButton,
    Menu,
    MenuItem,
    Toolbar,
    Typography,
} from "@mui/material";

import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import travelBg from "../../assets/airplane_icon.png";
import { useAuthStore } from "../../store/authStore/authModal.store";

function AppHeader() {
    const navigate = useNavigate();

    const { role, logout } = useAuthStore();

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const navigation =
        role === "ADMIN"
            ? [
                  {
                      label: "Dashboard",
                      path: "/admin/dashboard",
                  },
                  {
                      label: "Users",
                      path: "/admin/users",
                  },
                  {
                      label: "Policies",
                      path: "/admin/policies",
                  },
                  {
                      label: "Plans",
                      path: "/admin/plans",
                  },
                  {
                      label: "Analytics",
                      path: "/admin/analytics",
                  },
              ]
            : [
                  {
                      label: "Dashboard",
                      path: "/dashboard",
                  },
                  {
                      label: "My Trips",
                      path: "/trips",
                  },
                  {
                      label: "Policies",
                      path: "/policies",
                  },
                  {
                      label: "Recommendations",
                      path: "/recommendations",
                  },
              ];

    const handleLogout = () => {
        logout();

        navigate("/");
    };

    return (
        <AppBar
            position="sticky"
            elevation={1}
            sx={{
                backgroundColor: "#f0954f",
            }}
        >
            <Toolbar
                sx={{
                    display: "flex",
                    alignItems: "center",
                    minHeight: "70px",
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexGrow: 1,
                        cursor: "pointer",
                    }}
                    onClick={() => navigate("/dashboard")}
                >
                    <Box
                        component="img"
                        src={travelBg}
                        alt="Travel Logo"
                        sx={{
                            width: 40,
                            height: 40,
                        }}
                    />

                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                        }}
                    >
                        Ezy Travel Insurance
                    </Typography>
                    <Typography
                        sx={{
                            fontWeight: 500,
                        }}
                    >
                        {role}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    {navigation.map((item) => (
                        <Button
                            key={item.path}
                            color="inherit"
                            onClick={() => navigate(item.path)}
                            sx={{
                                textTransform: "none",
                                fontWeight: 500,
                            }}
                        >
                            {item.label}
                        </Button>
                    ))}

                    <IconButton color="inherit">
                        <NotificationsOutlinedIcon />
                    </IconButton>

                    <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                        <Avatar
                            sx={{
                                width: 36,
                                height: 36,
                            }}
                        />
                    </IconButton>
                </Box>

                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                >
                    <MenuItem
                        onClick={() => {
                            navigate("/profile");
                            setAnchorEl(null);
                        }}
                    >
                        Profile
                    </MenuItem>

                    <MenuItem
                        onClick={() => {
                            setAnchorEl(null);
                            handleLogout();
                        }}
                    >
                        Logout
                    </MenuItem>
                </Menu>
            </Toolbar>
        </AppBar>
    );
}

export default AppHeader;
