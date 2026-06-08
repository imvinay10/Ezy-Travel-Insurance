import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PolicyOutlinedIcon from "@mui/icons-material/PolicyOutlined";
import SearchIcon from "@mui/icons-material/Search";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import DeactivatePolicyDialog from "../../../components/policies/DeactivatePolicyDialog";
import PolicyFormDialog from "../../../components/policies/PolicyFormDialog";
import type { Policy } from "../../../components/policies/policies.request";
import { useAdminPolicies } from "../../../hooks/admin/useAdminData";
import { useUpdatePolicyStatus } from "../../../hooks/admin/useAdminPolicyMutations";
import { usePolicyDialogStore } from "../../../store/policyDialog.store";

const formatMoney = (amount: number, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);

function StatCard({
    label,
    value,
    accent,
}: {
    label: string;
    value: number;
    accent: string;
}) {
    return (
        <Paper
            sx={{
                p: 2.5,
                borderRadius: 3,
                flex: 1,
                minWidth: 160,
                border: "1px solid #f2e6da",
                bgcolor: "#fff",
            }}
        >
            <Typography variant="body2" color="text.secondary">
                {label}
            </Typography>
            <Typography
                variant="h4"
                sx={{ fontWeight: 800, color: accent, mt: 0.5 }}
            >
                {value}
            </Typography>
        </Paper>
    );
}

export default function AdminPoliciesPage() {
    const { data: policies = [], isLoading, error } = useAdminPolicies();
    const statusMutation = useUpdatePolicyStatus();
    const { openCreatePolicy, openEditPolicy, openDeactivatePolicy } =
        usePolicyDialogStore();

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<
        "ALL" | "ACTIVE" | "INACTIVE"
    >("ALL");

    const filteredPolicies = useMemo(() => {
        const query = search.trim().toLowerCase();

        return policies.filter((policy: Policy) => {
            const matchesSearch =
                !query ||
                policy.name.toLowerCase().includes(query) ||
                policy.code.toLowerCase().includes(query);

            const matchesStatus =
                statusFilter === "ALL" || policy.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [policies, search, statusFilter]);

    const stats = useMemo(() => {
        const active = policies.filter(
            (p: Policy) => p.status === "ACTIVE",
        ).length;
        return {
            total: policies.length,
            active,
            inactive: policies.length - active,
        };
    }, [policies]);

    const handleToggleStatus = async (policy: Policy) => {
        const nextStatus = policy.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        try {
            await statusMutation.mutateAsync({
                id: policy.id,
                status: nextStatus,
            });
        } catch {
            console.error("error");
        }
    };

    return (
        <>
            <Stack spacing={3}>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        justifyContent: "space-between",
                        alignItems: { xs: "flex-start", md: "center" },
                        gap: 2,
                    }}
                >
                    <Box>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                mb: 0.5,
                            }}
                        >
                            <PolicyOutlinedIcon sx={{ color: "#f0954f" }} />
                            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                                Policies
                            </Typography>
                        </Box>
                        <Typography variant="body1" color="text.secondary">
                            Create, edit, activate or deactivate insurance
                            plans.
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreatePolicy}
                        sx={{
                            bgcolor: "#f0954f",
                            px: 3,
                            "&:hover": { bgcolor: "#d97f3a" },
                        }}
                    >
                        Create Policy
                    </Button>
                </Box>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <StatCard
                        label="Total Plans"
                        value={stats.total}
                        accent="#f0954f"
                    />
                    <StatCard
                        label="Active"
                        value={stats.active}
                        accent="#2e7d32"
                    />
                    <StatCard
                        label="Inactive"
                        value={stats.inactive}
                        accent="#757575"
                    />
                </Stack>

                <Paper
                    sx={{
                        p: { xs: 2, md: 3 },
                        borderRadius: 3,
                        border: "1px solid #f2e6da",
                    }}
                >
                    <Stack
                        direction={{ xs: "column", md: "row" }}
                        spacing={2}
                        sx={{ mb: 3 }}
                    >
                        <TextField
                            size="small"
                            placeholder="Search by name, code or description..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            sx={{ flex: 1 }}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                        <Stack direction="row" spacing={1}>
                            {(["ALL", "ACTIVE", "INACTIVE"] as const).map(
                                (filter) => (
                                    <Chip
                                        key={filter}
                                        label={
                                            filter === "ALL"
                                                ? "All"
                                                : filter === "ACTIVE"
                                                  ? "Active"
                                                  : "Inactive"
                                        }
                                        clickable
                                        color={
                                            statusFilter === filter
                                                ? "primary"
                                                : "default"
                                        }
                                        onClick={() => setStatusFilter(filter)}
                                        sx={{
                                            ...(statusFilter === filter && {
                                                bgcolor: "#f0954f",
                                                color: "white",
                                                "&:hover": {
                                                    bgcolor: "#d97f3a",
                                                },
                                            }),
                                        }}
                                    />
                                ),
                            )}
                        </Stack>
                    </Stack>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            Unable to load policies.
                        </Alert>
                    )}

                    {isLoading ? (
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                py: 6,
                            }}
                        >
                            <CircularProgress sx={{ color: "#f0954f" }} />
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Code</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Description</TableCell>
                                        <TableCell>Coverage</TableCell>
                                        <TableCell>Premium / day</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="right">
                                            Actions
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredPolicies.map((policy: Policy) => (
                                        <TableRow
                                            key={policy.id}
                                            hover
                                            sx={{
                                                opacity:
                                                    policy.status === "INACTIVE"
                                                        ? 0.7
                                                        : 1,
                                            }}
                                        >
                                            <TableCell>
                                                <Chip
                                                    label={policy.code}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 700,
                                                        bgcolor: "#fff7f0",
                                                        color: "#c76b1e",
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Typography
                                                    sx={{ fontWeight: 600 }}
                                                >
                                                    {policy.name}
                                                </Typography>
                                            </TableCell>
                                            <TableCell
                                                sx={{
                                                    maxWidth: 220,
                                                    color: "text.secondary",
                                                }}
                                            >
                                                <Typography
                                                    variant="body2"
                                                    noWrap
                                                >
                                                    {policy.description}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                {formatMoney(
                                                    policy.coverageAmount,
                                                    policy.currency,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {formatMoney(
                                                    policy.premiumAmount,
                                                    policy.currency,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1,
                                                    }}
                                                >
                                                    <Switch
                                                        size="small"
                                                        checked={
                                                            policy.status ===
                                                            "ACTIVE"
                                                        }
                                                        disabled={
                                                            statusMutation.isPending
                                                        }
                                                        onChange={() =>
                                                            handleToggleStatus(
                                                                policy,
                                                            )
                                                        }
                                                        color="success"
                                                    />
                                                    <Chip
                                                        label={policy.status}
                                                        size="small"
                                                        color={
                                                            policy.status ===
                                                            "ACTIVE"
                                                                ? "success"
                                                                : "default"
                                                        }
                                                    />
                                                </Box>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        justifyContent:
                                                            "flex-end",
                                                        gap: 0.5,
                                                    }}
                                                >
                                                    <Tooltip title="Edit policy">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() =>
                                                                openEditPolicy(
                                                                    policy,
                                                                )
                                                            }
                                                        >
                                                            <EditOutlinedIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Deactivate policy">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() =>
                                                                openDeactivatePolicy(
                                                                    policy,
                                                                )
                                                            }
                                                        >
                                                            <DeleteOutlineIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {!isLoading && !filteredPolicies.length && (
                        <Box sx={{ textAlign: "center", py: 6 }}>
                            <PolicyOutlinedIcon
                                sx={{
                                    fontSize: 48,
                                    color: "#e0d5c8",
                                    mb: 1,
                                }}
                            />
                            <Typography color="text.secondary">
                                {policies.length
                                    ? "No policies match your search."
                                    : "No policies yet. Create your first plan."}
                            </Typography>
                            {!policies.length && (
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={openCreatePolicy}
                                    sx={{
                                        mt: 2,
                                        bgcolor: "#f0954f",
                                    }}
                                >
                                    Create Policy
                                </Button>
                            )}
                        </Box>
                    )}
                </Paper>
            </Stack>

            <PolicyFormDialog />
            <DeactivatePolicyDialog />
        </>
    );
}
