import {
    Alert,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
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
import moment from "moment";
import { useState } from "react";
import { useAdminClaims } from "../../../hooks/admin/useAdminData";
import { useApproveClaim, useDenyClaim } from "../../../hooks/admin/useAdminTripMutations";

interface Claim {
    id: string;
    userId: string;
    tripId: string;
    insurancePolicyId?: string;
    insurancePolicy?: {
        id: string;
        name: string;
    };
    claimedAmount?: number;
    status: string;
    createdAt: string;
    user?: {
        firstName?: string;
        lastName?: string;
        email?: string;
    };
    trip?: {
        destinationCountry?: string;
    };
    approvedAmount?: number;
    adminNotes?: string;
    rejectionReason?: string;
    decisionDate?: string;
}

export default function AdminClaimsPage() {
    const [statusFilter, setStatusFilter] = useState("ALL");
    const { data: claims = [], isLoading, error } = useAdminClaims(statusFilter === "ALL" ? undefined : statusFilter);
    const approveMutation = useApproveClaim();
    const denyMutation = useDenyClaim();

    const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
    const [showApproveDialog, setShowApproveDialog] = useState(false);
    const [showDenyDialog, setShowDenyDialog] = useState(false);
    const [approvedAmount, setApprovedAmount] = useState("");
    const [adminNotes, setAdminNotes] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");

    const handleApprove = async () => {
        if (!selectedClaim || !approvedAmount) return;
        await approveMutation.mutateAsync({
            id: selectedClaim.id,
            approvedAmount: Number(approvedAmount),
            adminNotes,
        });
        setShowApproveDialog(false);
        setApprovedAmount("");
        setAdminNotes("");
        setSelectedClaim(null);
    };

    const handleDeny = async () => {
        if (!selectedClaim || !rejectionReason) return;
        await denyMutation.mutateAsync({
            id: selectedClaim.id,
            rejectionReason,
        });
        setShowDenyDialog(false);
        setRejectionReason("");
        setSelectedClaim(null);
    };

    return (
        <Stack spacing={3}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Claims
            </Typography>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                    <Select
                        size="small"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        sx={{ minWidth: 140 }}
                    >
                        <MenuItem value="ALL">All Statuses</MenuItem>
                        <MenuItem value="UNDER_REVIEW">Under Review</MenuItem>
                        <MenuItem value="APPROVED">Approved</MenuItem>
                        <MenuItem value="REJECTED">Rejected</MenuItem>
                    </Select>
                </Stack>
                {error && <Alert severity="error">Unable to load claims.</Alert>}
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell>Trip</TableCell>
                            <TableCell>Policy</TableCell>
                            <TableCell>Claimed</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Submitted</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {claims.map((claim: Claim) => (
                            <TableRow key={claim.id}>
                                <TableCell>
                                    {claim.user?.firstName
                                        ? `${claim.user.firstName} ${claim.user.lastName}`
                                        : claim.userId}
                                    {claim.user?.email && (
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            {claim.user.email}
                                        </Typography>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {claim.trip?.destinationCountry || claim.tripId}
                                </TableCell>
                                <TableCell>
                                    {claim.insurancePolicy?.name
                                        ? claim.insurancePolicy.name
                                        : claim.trip?.destinationCountry
                                            ? "Trip Policy"
                                            : "-"}
                                </TableCell>
                                <TableCell>
                                    {claim.claimedAmount
                                        ? `₹${Number(claim.claimedAmount).toLocaleString()}`
                                        : "-"}
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={claim.status}
                                        color={
                                            claim.status === "APPROVED"
                                                ? "success"
                                                : claim.status === "REJECTED"
                                                  ? "error"
                                                  : "warning"
                                        }
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    {moment(claim.createdAt).format("DD-MM-YYYY")}
                                </TableCell>
                                <TableCell>
                                    {claim.status === "UNDER_REVIEW" && (
                                        <>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="success"
                                                onClick={() => {
                                                    setSelectedClaim(claim);
                                                    setShowApproveDialog(true);
                                                }}
                                                sx={{ mr: 1 }}
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                color="error"
                                                onClick={() => {
                                                    setSelectedClaim(claim);
                                                    setShowDenyDialog(true);
                                                }}
                                            >
                                                Deny
                                            </Button>
                                        </>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!isLoading && !claims.length && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                        No claims found.
                    </Typography>
                )}
            </Paper>

            <Dialog open={showApproveDialog} onClose={() => setShowApproveDialog(false)}>
                <DialogTitle>Approve Claim</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                            label="Approved Amount"
                            type="number"
                            value={approvedAmount}
                            onChange={(e) => setApprovedAmount(e.target.value)}
                            required
                        />
                        <TextField
                            label="Admin Notes/Explanation"
                            multiline
                            rows={3}
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowApproveDialog(false)}>Cancel</Button>
                    <Button
                        onClick={handleApprove}
                        variant="contained"
                        color="success"
                        disabled={approveMutation.isPending || !approvedAmount}
                    >
                        {approveMutation.isPending ? "Approving..." : "Approve"}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={showDenyDialog} onClose={() => setShowDenyDialog(false)}>
                <DialogTitle>Deny Claim</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                            label="Rejection Reason"
                            multiline
                            rows={3}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            required
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShowDenyDialog(false)}>Cancel</Button>
                    <Button
                        onClick={handleDeny}
                        variant="contained"
                        color="error"
                        disabled={denyMutation.isPending || !rejectionReason}
                    >
                        {denyMutation.isPending ? "Denying..." : "Deny"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Stack>
    );
}