const safeNumber = (value, options = {}) =>
    Number.isFinite(value)
        ? value.toLocaleString("en-IN", options)
        : "-";

const asEnergy = (value) =>
    `${safeNumber(value, { maximumFractionDigits: 0 })} kWh`;

const asMoney = (value) =>
    `Rs. ${safeNumber(value, { maximumFractionDigits: 0 })}`;

const drawMetric = (
    doc,
    x,
    y,
    width,
    label,
    value,
    featured = false
) => {
    doc.setFillColor(
        featured ? 27 : 247,
        featured ? 104 : 250,
        featured ? 64 : 248
    );

    doc.roundedRect(
        x,
        y,
        width,
        66,
        8,
        8,
        "F"
    );

    doc.setTextColor(
        featured ? 222 : 93,
        featured ? 240 : 111,
        featured ? 225 : 100
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);

    doc.text(
        label.toUpperCase(),
        x + 12,
        y + 18
    );

    doc.setTextColor(
        featured ? 255 : 25,
        featured ? 255 : 53,
        featured ? 255 : 41
    );

    doc.setFontSize(15);

    doc.text(
        value,
        x + 12,
        y + 43
    );
};

export async function downloadSolarReport(assessment) {
    const [
        { jsPDF },
        { default: autoTable }
    ] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable")
    ]);

    const doc = new jsPDF({
        unit: "pt",
        format: "a4"
    });

    const {
        location = {},
        roof = {},
        system = {},
        generation = {},
        financial = {},
        monthlyProfile = [],
        annualSelfConsumedEnergy,
        annualExcessGeneration,
        annualCoverage
    } = assessment;

    const pageWidth =
        doc.internal.pageSize.getWidth();

    const margin = 42;
    const gap = 10;

    const metricWidth =
        (pageWidth - margin * 2 - gap * 2) / 3;

    doc.setFillColor(22, 61, 42);
    doc.rect(
        0,
        0,
        pageWidth,
        118,
        "F"
    );

    doc.setFillColor(244, 180, 54);
    doc.circle(
        pageWidth - 52,
        34,
        30,
        "F"
    );

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);

    doc.text(
        "SolarPI",
        margin,
        49
    );

    doc.setFontSize(9);
    doc.setTextColor(194, 219, 201);

    doc.text(
        "ROOFTOP SOLAR ASSESSMENT",
        margin,
        68
    );

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);

    doc.text(
        "Your solar opportunity",
        margin,
        96
    );

    doc.setTextColor(71, 91, 78);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text(
        `Prepared for: ${location.name || "Selected location"}`,
        margin,
        143
    );

    doc.text(
        `Generated: ${new Date().toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        )}`,
        margin,
        159
    );

    drawMetric(
        doc,
        margin,
        181,
        metricWidth,
        "Recommended capacity",
        `${safeNumber(
            system.capacity,
            { maximumFractionDigits: 2 }
        )} kW`,
        true
    );

    drawMetric(
        doc,
        margin + metricWidth + gap,
        181,
        metricWidth,
        "Annual generation",
        asEnergy(generation.annual)
    );

    drawMetric(
        doc,
        margin + (metricWidth + gap) * 2,
        181,
        metricWidth,
        "Annual savings",
        asMoney(financial.annualSavings)
    );

    drawMetric(
        doc,
        margin,
        257,
        metricWidth,
        "Solar panels",
        safeNumber(system.panelCount)
    );

    drawMetric(
        doc,
        margin + metricWidth + gap,
        257,
        metricWidth,
        "Installation cost",
        asMoney(financial.installationCost)
    );

    drawMetric(
        doc,
        margin + (metricWidth + gap) * 2,
        257,
        metricWidth,
        "Payback period",
        `${safeNumber(
            financial.paybackPeriod,
            { maximumFractionDigits: 1 }
        )} years`
    );

    doc.setTextColor(31, 63, 44);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);

    doc.text(
        "Energy outcome",
        margin,
        361
    );

    doc.setFont("helvetica", "normal");
    doc.setTextColor(93, 112, 100);
    doc.setFontSize(9);

    doc.text(
        "Assessment values returned by the SolarPI calculation engine.",
        margin,
        377
    );

    const outcome = [
        [
            "Self-consumed energy",
            asEnergy(annualSelfConsumedEnergy)
        ],
        [
            "Excess generation",
            asEnergy(annualExcessGeneration)
        ],
        [
            "Annual energy coverage",
            `${safeNumber(
                annualCoverage,
                { maximumFractionDigits: 1 }
            )}%`
        ],
        [
            "Roof area",
            `${safeNumber(
                roof.area,
                { maximumFractionDigits: 1 }
            )} m2`
        ],
        [
            "Usable rooftop area",
            `${safeNumber(
                roof.usablePercentage,
                { maximumFractionDigits: 0 }
            )}%`
        ],
        [
            "Average daily generation",
            asEnergy(generation.daily)
        ]
    ];

    autoTable(doc, {
        startY: 391,
        body: [
            outcome.slice(0, 3).flat(),
            outcome.slice(3, 6).flat()
        ],
        theme: "plain",
        styles: {
            cellPadding: 7,
            font: "helvetica",
            fontSize: 8,
            textColor: [37, 67, 48]
        },
        columnStyles: {
            0: { cellWidth: 92 },
            1: {
                cellWidth: 78,
                fontStyle: "bold"
            },
            2: { cellWidth: 92 },
            3: {
                cellWidth: 78,
                fontStyle: "bold"
            },
            4: { cellWidth: 92 },
            5: {
                cellWidth: 78,
                fontStyle: "bold"
            }
        },
        didParseCell: (data) => {
            data.cell.styles.fillColor =
                data.row.index % 2 === 0
                    ? [242, 248, 243]
                    : [255, 255, 255];
        }
    });

    const tableStartY =
        doc.lastAutoTable.finalY + 35;

    doc.setTextColor(31, 63, 44);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);

    doc.text(
        "Monthly performance",
        margin,
        tableStartY
    );

    doc.setFont("helvetica", "normal");
    doc.setTextColor(93, 112, 100);
    doc.setFontSize(9);

    doc.text(
        "Detailed monthly values from your assessment.",
        margin,
        tableStartY + 16
    );

    autoTable(doc, {
        startY: tableStartY + 27,

        head: [[
            "Month",
            "Irradiance",
            "Generation",
            "Consumption",
            "Self-consumed",
            "Excess",
            "Savings"
        ]],

        body: monthlyProfile.map((month) => [
            month.name || "-",

            `${safeNumber(
                month.averageIrradiance,
                { maximumFractionDigits: 2 }
            )} kWh/m2/day`,

            asEnergy(month.generation),

            asEnergy(month.consumption),

            asEnergy(month.selfConsumedEnergy),

            asEnergy(month.excessGeneration),

            asMoney(month.savings)
        ]),

        margin: {
            left: margin,
            right: margin,
            bottom: 38
        },

        styles: {
            cellPadding: 6,
            font: "helvetica",
            fontSize: 7,
            textColor: [49, 75, 59],
            lineColor: [223, 234, 226],
            lineWidth: 0.4
        },

        headStyles: {
            fillColor: [28, 92, 55],
            textColor: [255, 255, 255],
            fontStyle: "bold"
        },

        alternateRowStyles: {
            fillColor: [248, 251, 248]
        },

        didDrawPage: () => {
            const pageNumber =
                doc.getCurrentPageInfo().pageNumber;

            const height =
                doc.internal.pageSize.getHeight();

            doc.setDrawColor(
                222,
                233,
                225
            );

            doc.line(
                margin,
                height - 28,
                pageWidth - margin,
                height - 28
            );

            doc.setFontSize(7);
            doc.setTextColor(
                116,
                133,
                121
            );

            doc.text(
                "SolarPI - Solar assessment report | Made by Harsh",
                margin,
                height - 16
            );

            doc.text(
                `Page ${pageNumber}`,
                pageWidth - margin,
                height - 16,
                { align: "right" }
            );
        }
    });

    const locationName =
        (location.name || "solar-assessment")
            .replace(/[^a-z0-9]+/gi, "-")
            .replace(/^-|-$/g, "")
            .toLowerCase();

    doc.save(
        `solarpi-${locationName || "report"}-report.pdf`
    );
}