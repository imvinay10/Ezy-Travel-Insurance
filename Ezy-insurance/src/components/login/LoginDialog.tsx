import GoogleIcon from "@mui/icons-material/Google";
import {
    Alert,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Stack,
    TextField,
} from "@mui/material";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import travelBg from "../../assets/airplane_icon.png";
import {
    useAuthModalStore,
    useAuthStore,
} from "../../store/authStore/authModal.store";

function LoginDialog() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const {
        isLoginOpen,
        closeLogin,
        // openSignup,
    } = useAuthModalStore();
    const setAuth = useAuthStore((state) => state.setAuth);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    const handleLogin = async () => {
        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await axios.post(
                "http://localhost:3000/auth/login",
                {
                    email: email,
                    password: password,
                },
            );

            if (response.status === 201) {
                const token = response.data.accessToken;
                const user = response.data.user;

                if (!token || !user) {
                    throw new Error("Invalid login response");
                }

                setSuccess("Redirecting to user page...");

                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));
                setAuth(token, user.role);
                closeLogin();
                if (user.role === "ADMIN") return navigate("/admin/dashboard");
                return navigate("/dashboard");
            }
        } catch (err: any) {
            setError(
                err?.response?.data?.message || "Invalid email or password",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isLoginOpen} onClose={closeLogin} fullWidth maxWidth="xs">
            <DialogTitle
                sx={{
                    textAlign: "center",
                    fontWeight: 700,
                }}
            >
                <img src={travelBg} alt="Travel Icon" width={40} />
                <br />
                Login to Ezy Insurance
            </DialogTitle>

            <DialogContent sx={{ mt: 2 }}>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    {error && <Alert severity="error">{error}</Alert>}

                    {success && <Alert severity="success">{success}</Alert>}

                    <TextField
                        fullWidth
                        label="Email"
                        value={email}
                        disabled={loading}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <TextField
                        fullWidth
                        label="Password"
                        type="password"
                        value={password}
                        disabled={loading}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </Stack>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 3,
                    pb: 3,
                }}
            >
                <Button onClick={closeLogin} disabled={loading}>
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={handleLogin}
                    disabled={loading}
                    sx={{
                        backgroundColor: "#f0954f",
                    }}
                >
                    {loading ? (
                        <CircularProgress size={20} color="inherit" />
                    ) : (
                        "Login"
                    )}
                </Button>

                <Divider sx={{ my: 2 }}>OR</Divider>

                <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<GoogleIcon />}
                    onClick={() => {
                        window.location.href =
                            "http://localhost:3000/auth/google";
                    }}
                >
                    Continue with Google
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default LoginDialog;
