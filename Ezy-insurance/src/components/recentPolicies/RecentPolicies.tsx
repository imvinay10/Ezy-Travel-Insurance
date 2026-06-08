import {
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Typography,
} from "@mui/material";

import { useMyTrips } from "../../hooks/trips/trip.hooks";

const formatMoney = (
  amount?: number,
  currency = "INR",
) => {
  if (!amount) {
    return "-";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
};

interface TripPolicy {
  id: string;
  destinationCountry: string;
  policyName?: string;
  policyPremiumAmount?: number;
  policyCoverageAmount?: number;
  policyCurrency?: string;
}

function RecentPolicies() {
  const {
    data: trips = [],
    isLoading,
  } = useMyTrips();

  const tripPolicies =
    trips.filter(
      (trip: TripPolicy) =>
        Boolean(trip.policyName),
    );

  return (
    <Card>
      <CardContent>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            mb: 2,
          }}
        >
          Recent Policies
        </Typography>

        {isLoading && (
          <Typography color="text.secondary">
            Loading policies...
          </Typography>
        )}

        {!isLoading && !tripPolicies.length && (
          <Typography color="text.secondary">
            No trip policies yet.
          </Typography>
        )}

        {!isLoading && Boolean(tripPolicies.length) && (
          <Table>
            <TableBody>
              {tripPolicies.map(
                (trip: TripPolicy) => (
                  <TableRow key={trip.id}>
                    <TableCell>
                      {trip.policyName}
                    </TableCell>
                    <TableCell>
                      {trip.destinationCountry}
                    </TableCell>
                    <TableCell>
                      {formatMoney(
                        trip.policyPremiumAmount,
                        trip.policyCurrency,
                      )}
                    </TableCell>
                    <TableCell>
                      Cover{" "}
                      {formatMoney(
                        trip.policyCoverageAmount,
                        trip.policyCurrency,
                      )}
                    </TableCell>
                  </TableRow>
                ),
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentPolicies;
