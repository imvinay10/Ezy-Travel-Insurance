import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import AuthSuccess from "./components/authSuccess/AuthSuccess";
import AdminLayout from "./components/layout/AdminLayout";
import AdminAnalyticsPage from "./modules/admin/analytics/AdminAnalyticsPage";
import AdminClaimsPage from "./modules/admin/claims/AdminClaimsPage";
import AdminDashboardPage from "./modules/admin/dashboard/AdminDashboardPage";
import AdminDestinationsPage from "./modules/admin/destinations/AdminDestinationsPage";
import AdminPaymentsPage from "./modules/admin/payments/AdminPaymentsPage";
import AdminPoliciesPage from "./modules/admin/policies/AdminPoliciesPage";
import AdminTripsPage from "./modules/admin/trips/AdminTripsPage";
import AdminUsersPage from "./modules/admin/users/AdminUsersPage";
import UserDashboard from "./modules/dashboard/UserDashboard";
import Homepage from "./modules/homepage/Homepage";

function RequireAuth({ children }: { children: ReactNode }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function DashboardRedirect() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (user?.role === "admin") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <UserDashboard />;
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<Homepage />} />

            <Route path="/auth-success" element={<AuthSuccess />} />

            <Route
                path="/dashboard"
                element={
                    <RequireAuth>
                        <DashboardRedirect />
                    </RequireAuth>
                }
            />
            <Route
                path="/admin"
                element={<Navigate to="/admin/dashboard" replace />}
            />

            <Route
                path="/admin/dashboard"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminDashboardPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />
            <Route
                path="/admin/users"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminUsersPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />
            <Route
                path="/admin/trips"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminTripsPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />
            <Route
                path="/admin/policies"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminPoliciesPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />
            <Route
                path="/admin/destinations"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminDestinationsPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />
            <Route
                path="/admin/payments"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminPaymentsPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />
            <Route
                path="/admin/claims"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminClaimsPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />
            <Route
                path="/admin/analytics"
                element={
                    <RequireAuth>
                        <AdminLayout>
                            <AdminAnalyticsPage />
                        </AdminLayout>
                    </RequireAuth>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
