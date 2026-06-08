import {
    Alert,
    Box,
    Chip,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useAdminUsers } from "../../../hooks/admin/useAdminData";

export default function AdminUsersPage() {
    const { data: users = [], isLoading, error } = useAdminUsers();
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("ALL");

    const filteredUsers = useMemo(
        () =>
            users.filter(
                (user: any) =>
                    (role === "ALL" || user.role === role) &&
                    `${user.firstName} ${user.lastName} ${user.email}`
                        .toLowerCase()
                        .includes(search.toLowerCase()),
            ),
        [users, search, role],
    );

    return (
        <Stack spacing={3}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Users
            </Typography>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    sx={{ mb: 2 }}
                >
                    <TextField
                        label="Search users"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        fullWidth
                    />
                    <FormControl sx={{ minWidth: 180 }}>
                        <InputLabel>Role</InputLabel>
                        <Select
                            label="Role"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            <MenuItem value="ALL">All roles</MenuItem>
                            <MenuItem value="ADMIN">Admin</MenuItem>
                            <MenuItem value="USER">User</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
                {error && <Alert severity="error">Unable to load users.</Alert>}
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Phone</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Provider</TableCell>
                            <TableCell>Created</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredUsers.map((user: any) => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    {user.firstName} {user.lastName}
                                </TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>{user.phoneNumber}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={user.role}
                                        color={
                                            user.role === "ADMIN"
                                                ? "warning"
                                                : "default"
                                        }
                                    />
                                </TableCell>
                                <TableCell>{user.provider}</TableCell>
                                <TableCell>{user.createdAt}</TableCell>
                                <TableCell>
                                    <Box sx={{ display: "flex", gap: 1 }}>
                                        <Chip
                                            label="View"
                                            color="info"
                                            variant="outlined"
                                        />
                                        <Chip
                                            label="Disable"
                                            color="error"
                                            variant="outlined"
                                        />
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!isLoading && !filteredUsers.length && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                        No users found.
                    </Typography>
                )}
            </Paper>
        </Stack>
    );
}
