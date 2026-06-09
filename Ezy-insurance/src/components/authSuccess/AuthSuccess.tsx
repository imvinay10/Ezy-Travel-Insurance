import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore/authModal.store";

function AuthSuccess() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const setAuth = useAuthStore((state) => state.setAuth);

    useEffect(() => {
        const token = searchParams.get("token");
        const user = searchParams.get("user");

        if (token && user) {
            const parsedUser = JSON.parse(user);

            localStorage.setItem("token", token);

            localStorage.setItem("user", JSON.stringify(parsedUser));

            setAuth(token, parsedUser.role);

            if (parsedUser.role === "ADMIN") {
                navigate("/admin/dashboard");
            } else {
                navigate("/dashboard");
            }
        } else {
            navigate("/");
        }
    }, [navigate, searchParams, setAuth]);

    return <div>Logging in...</div>;
}

export default AuthSuccess;
