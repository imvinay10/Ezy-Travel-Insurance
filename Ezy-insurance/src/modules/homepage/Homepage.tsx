import {
    AppBar,
    Box,
    Button,
    Divider,
    Grid,
    Toolbar,
    Typography,
} from "@mui/material";

import FlashOnIcon from "@mui/icons-material/FlashOn";
import GroupsIcon from "@mui/icons-material/Groups";
import PublicIcon from "@mui/icons-material/Public";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";

import travelBg from "../../assets/airplane_icon.png";
import beachBg from "../../assets/bg-beach.jpg";

import LoginDialog from "../../components/login/LoginDialog";
import SignUpDialog from "../../components/signup/SignUpDialog";
import { useAuthModalStore } from "../../store/authStore/authModal.store";

function Homepage() {
    const openLogin = useAuthModalStore((state) => state.openLogin);
    const openSignup = useAuthModalStore((state) => state.openSignup);

    const stats = [
        {
            title: "1 Cr+",
            subtitle: "Policies Issued Last Year",
            icon: <VerifiedUserIcon sx={{ fontSize: 50, color: "#f0954f" }} />,
        },
        {
            title: "5 Cr+",
            subtitle: "Customers Served Since Inception",
            icon: <GroupsIcon sx={{ fontSize: 50, color: "#f0954f" }} />,
        },
        {
            title: "Instant",
            subtitle: "On-the-Spot Travel Insurance",
            icon: <FlashOnIcon sx={{ fontSize: 50, color: "#f0954f" }} />,
        },
        {
            title: "190+",
            subtitle: "Destinations Covered",
            icon: <PublicIcon sx={{ fontSize: 50, color: "#f0954f" }} />,
        },
    ];

    return (
        <>
            <Box
                sx={{
                    backgroundImage: `
                        linear-gradient(
                            rgba(255, 255, 255, 0.21),
                            rgba(255, 255, 255, 0.27)
                        ),
                        url(${beachBg})
                    `,
                    minHeight: "100vh",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                }}
            >
                <AppBar
                    position="sticky"
                    elevation={1}
                    sx={{ backgroundColor: "#f0954f" }}
                >
                    <Toolbar
                        sx={{
                            minHeight: "70px",
                            display: "flex",
                            alignItems: "center",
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

                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                Ezy Travel Insurance
                            </Typography>
                        </Box>

                        {/* NAV */}
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                            }}
                        >
                            <Button
                                color="inherit"
                                sx={{ textTransform: "none" }}
                            >
                                Plans
                            </Button>

                            <Divider
                                orientation="vertical"
                                flexItem
                                sx={{ bgcolor: "white", opacity: 0.5 }}
                            />

                            <Button
                                color="inherit"
                                sx={{ textTransform: "none" }}
                            >
                                Contact Us
                            </Button>

                            <Button
                                variant="contained"
                                onClick={openLogin}
                                sx={{
                                    backgroundColor: "white",
                                    color: "#f0954f",
                                    textTransform: "capitalize",
                                }}
                            >
                                Login
                            </Button>

                            <Button
                                onClick={openSignup}
                                sx={{
                                    backgroundColor: "white",
                                    color: "#f0954f",
                                    textTransform: "capitalize",
                                }}
                            >
                                Sign Up
                            </Button>
                        </Box>
                    </Toolbar>
                </AppBar>

                {/* HERO */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        px: 2,
                        py: 8,
                    }}
                >
                    <Box
                        sx={{
                            backgroundColor: "rgba(255,255,255,0.60)",
                            backdropFilter: "blur(8px)",
                            borderRadius: 3,
                            maxWidth: "900px",
                            p: 4,
                            mb: 5,
                        }}
                    >
                        <Typography
                            variant="h4"
                            sx={{ fontWeight: 700, mb: 2 }}
                        >
                            Your Trusted Travel Companion
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: "1.1rem",
                                color: "#555",
                                lineHeight: 1.8,
                            }}
                        >
                            Whether you're traveling for business, leisure, or a
                            dream vacation abroad, Ezy Travel Insurance provides
                            comprehensive coverage to protect you from
                            unexpected events.
                        </Typography>
                    </Box>

                    <Grid
                        container
                        spacing={3}
                        sx={{ maxWidth: "1200px", width: "100%" }}
                    >
                        {stats.map((item) => (
                            <Grid
                                size={{ xs: 12, sm: 6, md: 3 }}
                                key={item.subtitle}
                            >
                                <Box
                                    sx={{
                                        backgroundColor:
                                            "rgba(255,255,255,0.88)",
                                        borderRadius: 3,
                                        p: 3,
                                        textAlign: "center",
                                        height: "100%",
                                        boxShadow:
                                            "0 6px 20px rgba(0,0,0,0.10)",
                                    }}
                                >
                                    {/* ICON ONLY (MUI) */}
                                    <Box sx={{ mb: 2 }}>{item.icon}</Box>

                                    <Typography
                                        variant="h4"
                                        sx={{
                                            fontWeight: 700,
                                            color: "#f0954f",
                                        }}
                                    >
                                        {item.title}
                                    </Typography>

                                    <Typography
                                        sx={{ color: "#444", fontWeight: 500 }}
                                    >
                                        {item.subtitle}
                                    </Typography>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Box>

            <LoginDialog />
            <SignUpDialog />
        </>
    );
}

export default Homepage;
