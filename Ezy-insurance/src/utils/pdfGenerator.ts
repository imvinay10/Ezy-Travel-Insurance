import jsPDF from "jspdf";
import "jspdf-autotable";

interface TripUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
}

interface Companion {
    firstName: string;
    lastName: string;
    relationship: string;
    age: number;
}

interface TripDetails {
    id: string;
    destinationCountry: string;
    startDate: string | Date;
    endDate: string | Date;
    travelerAge?: number;
    travelers: number;
    purpose: string;
    status: string;
    notes?: string;
    createdAt: string | Date;
    primaryTravelerName?: string;
    policyName?: string;
    policyPremiumAmount?: number;
    policyCoverageAmount?: number;
    policyCurrency?: string;
    companions?: Companion[];
}

interface TripPDFData {
    trip: TripDetails;
    user?: TripUser | null;
}

const formatMoney = (amount?: number, currency = "INR"): string => {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
};

export const downloadTripPDF = (data: TripPDFData): void => {
    const { trip, user } = data;
    const doc = new jsPDF() as jsPDF & {
        autoTable: (options: Record<string, unknown>) => void;
        lastAutoTable?: { finalY: number };
    };

    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Trip Details", 14, 20);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);

    let yPos = 40;

    if (user) {
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0);
        doc.text("Created By", 14, yPos);
        yPos += 8;

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(50);
        doc.text(`Name: ${user.firstName} ${user.lastName}`, 14, yPos);
        yPos += 6;
        doc.text(`Email: ${user.email}`, 14, yPos);
        yPos += 6;
        if (user.phoneNumber) {
            doc.text(`Phone: ${user.phoneNumber}`, 14, yPos);
            yPos += 6;
        }
        yPos += 4;
    }

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0);
    doc.text("Trip Information", 14, yPos);
    yPos += 8;

    const tripDetailsRows: [string, string][] = [
        ["Destination", trip.destinationCountry],
        ["Status", trip.status],
        [
            "Start Date",
            new Date(trip.startDate).toLocaleDateString(),
        ],
        ["End Date", new Date(trip.endDate).toLocaleDateString()],
        ["Number of Travelers", String(trip.travelers)],
    ];

    if (trip.purpose) {
        tripDetailsRows.push(["Purpose", trip.purpose]);
    }

    if (trip.primaryTravelerName) {
        tripDetailsRows.push([
            "Primary Traveler",
            trip.primaryTravelerName,
        ]);
    }

    if (trip.travelerAge) {
        tripDetailsRows.push([
            "Traveler Age",
            String(trip.travelerAge),
        ]);
    }

    if (user) {
        tripDetailsRows.push([
            "Created By",
            `${user.firstName} ${user.lastName}`,
        ]);
    }

    tripDetailsRows.push([
        "Created At",
        new Date(trip.createdAt).toLocaleDateString(),
    ]);

    doc.autoTable({
        startY: yPos,
        body: tripDetailsRows,
        theme: "plain",
        styles: { fontSize: 10 },
        columnStyles: {
            0: { fontStyle: "bold", cellWidth: 40 },
            1: { cellWidth: 140 },
        },
        tableWidth: 190,
    });

    if (trip.policyName) {
        const policyStartY =
            (doc.lastAutoTable?.finalY || yPos) + 10;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0);
        doc.text("Policy Information", 14, policyStartY);

        const policyDetailsRows: [string, string][] = [
            ["Policy Name", trip.policyName],
        ];

        if (trip.policyPremiumAmount) {
            policyDetailsRows.push([
                "Premium Amount",
                formatMoney(trip.policyPremiumAmount, trip.policyCurrency),
            ]);
        }

        if (trip.policyCoverageAmount) {
            policyDetailsRows.push([
                "Coverage",
                formatMoney(trip.policyCoverageAmount, trip.policyCurrency),
            ]);
        }

        doc.autoTable({
            startY: policyStartY + 6,
            body: policyDetailsRows,
            theme: "plain",
            styles: { fontSize: 10 },
            columnStyles: {
                0: { fontStyle: "bold", cellWidth: 40 },
                1: { cellWidth: 140 },
            },
            tableWidth: 190,
        });
    }

    const companions = trip.companions || [];
    if (companions.length > 0) {
        const companionsStartY =
            (doc.lastAutoTable?.finalY || 0) + 10;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0);
        doc.text("Companions", 14, companionsStartY);

        doc.autoTable({
            startY: companionsStartY + 6,
            head: [["Name", "Relationship", "Age"]],
            body: companions.map((c) => [
                `${c.firstName} ${c.lastName}`,
                c.relationship,
                `${c.age} years`,
            ]),
            theme: "striped",
            styles: { fontSize: 10 },
            headStyles: { fillColor: [255, 117, 65] },
        });
    }

    if (trip.notes) {
        const notesStartY =
            (doc.lastAutoTable?.finalY || 0) + 10;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0);
        doc.text("Notes", 14, notesStartY);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(50);
        const splitNotes = doc.splitTextToSize(trip.notes, 180);
        doc.text(splitNotes, 14, notesStartY + 8);
    }

    doc.save(`trip-details-${trip.id}.pdf`);
};