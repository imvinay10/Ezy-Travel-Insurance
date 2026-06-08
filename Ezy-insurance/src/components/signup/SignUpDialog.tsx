import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import {
    Alert,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    InputAdornment,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import axios from "axios";
import { useState } from "react";

import travelBg from "../../assets/airplane_icon.png";
import { useAuthModalStore } from "../../store/authStore/authModal.store";
import { INITIAL_SIGNUP_FORM, type SignupFormData } from "./signup.interface";

function SignUpDialog() {
    const { isSignupOpen, closeSignup, openLogin } = useAuthModalStore();

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [formData, setFormData] =
        useState<SignupFormData>(INITIAL_SIGNUP_FORM);

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleDOBChange = (dob: string) => {
        const birthDate = new Date(dob);

        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();

        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (
            monthDiff < 0 ||
            (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
            age--;
        }

        setFormData((prev) => ({
            ...prev,
            dateOfBirth: dob,
            age,
        }));
    };

    const handleSignup = async () => {
        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const requiredFields: Array<keyof SignupFormData> = [
                "firstName",
                "lastName",
                "email",
                "phoneNumber",
                "dateOfBirth",
                "addressLine1",
                "city",
                "state",
                "country",
                "postalCode",
                "password",
                "confirmPassword",
            ];

            const missingField = requiredFields.find(
                (field) => !String(formData[field] ?? "").trim(),
            );

            if (missingField || !formData.age) {
                setError("Please complete all required information");
                return;
            }

            if (formData.password !== formData.confirmPassword) {
                setError("Passwords do not match");
                return;
            }

            const response = await axios.post(
                "http://localhost:3000/auth/register",
                {
                    firstName: formData.firstName.trim(),
                    lastName: formData.lastName.trim(),
                    email: formData.email.trim().toLowerCase(),
                    phoneNumber: formData.phoneNumber.trim(),

                    dateOfBirth: formData.dateOfBirth,
                    age: formData.age,

                    addressLine1: formData.addressLine1.trim(),
                    addressLine2: formData.addressLine2.trim(),

                    city: formData.city.trim(),
                    state: formData.state.trim(),
                    country: formData.country,
                    postalCode: formData.postalCode.trim(),

                    password: formData.password,
                },
            );

            if (response.status === 201 || response.status === 200) {
                setSuccess(
                    "Account created successfully. Redirecting to login...",
                );

                setTimeout(() => {
                    closeSignup();
                    openLogin();
                }, 1500);
            }
        } catch (err: unknown) {
            const message =
                err && typeof err === "object" && "response" in err
                    ? (err as { response?: { data?: { message?: string } } })
                          .response?.data?.message
                    : "Failed to create account";

            setError(message || "Failed to create account");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={isSignupOpen}
            onClose={closeSignup}
            fullWidth
            maxWidth="md"
        >
            <DialogTitle
                sx={{
                    textAlign: "center",
                    fontWeight: 700,
                }}
            >
                <img src={travelBg} alt="Travel Icon" width={40} />
                <br />
                Create Your Account
            </DialogTitle>

            <DialogContent
                sx={{
                    mt: 2,
                    maxHeight: "70vh",
                    overflowY: "auto",
                }}
            >
                <Stack spacing={2}>
                    {error && <Alert severity="error">{error}</Alert>}

                    {success && <Alert severity="success">{success}</Alert>}

                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Personal Information
                    </Typography>

                    <Grid container spacing={2}>
                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                fullWidth
                                label="First Name"
                                value={formData.firstName}
                                disabled={loading}
                                onChange={(e) =>
                                    handleChange("firstName", e.target.value)
                                }
                            />
                        </Grid>

                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                fullWidth
                                label="Last Name"
                                value={formData.lastName}
                                disabled={loading}
                                onChange={(e) =>
                                    handleChange("lastName", e.target.value)
                                }
                            />
                        </Grid>
                    </Grid>

                    <TextField
                        fullWidth
                        label="Email"
                        type="email"
                        value={formData.email}
                        disabled={loading}
                        onChange={(e) => handleChange("email", e.target.value)}
                    />

                    <TextField
                        fullWidth
                        label="Phone Number"
                        value={formData.phoneNumber}
                        disabled={loading}
                        onChange={(e) =>
                            handleChange("phoneNumber", e.target.value)
                        }
                    />

                    <Grid container spacing={2}>
                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                fullWidth
                                type="date"
                                label="Date of Birth"
                                slotProps={{
                                    inputLabel: {
                                        shrink: true,
                                    },
                                    input: {
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <CalendarMonthIcon color="action" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                                value={formData.dateOfBirth}
                                disabled={loading}
                                onChange={(e) =>
                                    handleDOBChange(e.target.value)
                                }
                            />
                        </Grid>

                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                fullWidth
                                label="Age"
                                value={formData.age ?? ""}
                                disabled
                            />
                        </Grid>
                    </Grid>

                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Address Information
                    </Typography>

                    <TextField
                        fullWidth
                        label="Address Line 1"
                        value={formData.addressLine1}
                        disabled={loading}
                        onChange={(e) =>
                            handleChange("addressLine1", e.target.value)
                        }
                    />

                    <TextField
                        fullWidth
                        label="Address Line 2"
                        value={formData.addressLine2}
                        disabled={loading}
                        onChange={(e) =>
                            handleChange("addressLine2", e.target.value)
                        }
                    />

                    <Grid container spacing={2}>
                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                fullWidth
                                label="City"
                                value={formData.city}
                                disabled={loading}
                                onChange={(e) =>
                                    handleChange("city", e.target.value)
                                }
                            />
                        </Grid>

                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                fullWidth
                                label="State"
                                value={formData.state}
                                disabled={loading}
                                onChange={(e) =>
                                    handleChange("state", e.target.value)
                                }
                            />
                        </Grid>
                    </Grid>

                    <Grid container spacing={2}>
                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                select
                                fullWidth
                                label="Country"
                                value={formData.country}
                                disabled={loading}
                                onChange={(e) =>
                                    handleChange("country", e.target.value)
                                }
                            >
                                <MenuItem value="India">India</MenuItem>
                                <MenuItem value="USA">USA</MenuItem>
                                <MenuItem value="UK">UK</MenuItem>
                                <MenuItem value="Japan">Japan</MenuItem>
                            </TextField>
                        </Grid>

                        <Grid
                            size={{
                                xs: 12,
                                md: 6,
                            }}
                        >
                            <TextField
                                fullWidth
                                label="Postal Code"
                                value={formData.postalCode}
                                disabled={loading}
                                onChange={(e) =>
                                    handleChange("postalCode", e.target.value)
                                }
                            />
                        </Grid>
                    </Grid>

                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Security
                    </Typography>

                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        value={formData.password}
                        disabled={loading}
                        onChange={(e) =>
                            handleChange("password", e.target.value)
                        }
                    />

                    <TextField
                        fullWidth
                        label="Confirm Password"
                        type="password"
                        value={formData.confirmPassword}
                        disabled={loading}
                        onChange={(e) =>
                            handleChange("confirmPassword", e.target.value)
                        }
                    />

                    <Typography variant="body2" sx={{ textAlign: "center" }}>
                        Already have an account?{" "}
                        <Button
                            size="small"
                            onClick={() => {
                                closeSignup();
                                openLogin();
                            }}
                        >
                            Login
                        </Button>
                    </Typography>
                </Stack>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 3,
                    pb: 3,
                }}
            >
                <Button onClick={closeSignup} disabled={loading}>
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={handleSignup}
                    disabled={loading}
                    sx={{
                        backgroundColor: "#f0954f",
                    }}
                >
                    {loading ? (
                        <CircularProgress size={20} color="inherit" />
                    ) : (
                        "Create Account"
                    )}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default SignUpDialog;
