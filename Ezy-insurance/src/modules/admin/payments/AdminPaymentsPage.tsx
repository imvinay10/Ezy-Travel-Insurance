import {
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import { useAdminPayments } from "../../../hooks/admin/useAdminData";

export default function AdminPaymentsPage() {
    const { data: payments = [], isLoading } = useAdminPayments();

    return (
        <Stack spacing={3}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
                Payments
            </Typography>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell>Trip</TableCell>
                            <TableCell>Policy</TableCell>
                            <TableCell>Amount</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Date</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {payments.map((payment: any) => (
                            <TableRow key={payment.id}>
                                <TableCell>
                                    {typeof payment.user === 'object' && payment.user?.firstName
                                        ? `${payment.user.firstName} ${payment.user.lastName}`
                                        : payment.user}
                                </TableCell>
                                <TableCell>{payment.trip}</TableCell>
                                <TableCell>{payment.policy}</TableCell>
                                <TableCell>
                                    {payment.amount} {payment.currency}
                                </TableCell>
                                <TableCell>{payment.paymentStatus}</TableCell>
                                <TableCell>{payment.createdAt}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {!isLoading && !payments.length && (
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                        No payments found.
                    </Typography>
                )}
            </Paper>
        </Stack>
    );
}
