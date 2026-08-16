const {
    getHistoricalSolarData,
    transformSolarData,
    calculateMonthlyAverages
} = require("./nasaservice");


async function calculateSolarAssessment(data) {
    const {
        roofArea,
        usablePercentage,
        monthlyConsumption,
        electricityTariff,
        latitude,
        longitude
    } = data;

    const usableArea =
        roofArea * (usablePercentage / 100);

    const panelArea = 2;
    const panelPower = 400;
    const panelEfficiency = 0.20;
    const performanceRatio = 0.80;

    const maxPanels =
        Math.floor(usableArea / panelArea);

    const nasaData =
        await getHistoricalSolarData(
            latitude,
            longitude
        );

    const records =
        transformSolarData(nasaData);

    const monthlyProfile =
        calculateMonthlyAverages(records);

    const daysInMonth = [
        31,
        28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31
    ];

    const annualConsumption =
        monthlyConsumption * 12;

    const annualIrradiance =
        monthlyProfile.reduce(
            (sum, month, index) =>
                sum +
                month.averageIrradiance *
                daysInMonth[index],
            0
        );

    const averageAnnualIrradiance =
        annualIrradiance / 365;

    const generationPerPanel =
        averageAnnualIrradiance *
        panelArea *
        panelEfficiency *
        performanceRatio *
        365;

    const requiredPanels =
        Math.ceil(
            annualConsumption /
            generationPerPanel
        );

    const panelCount =
        Math.min(
            requiredPanels,
            maxPanels
        );

    const capacity =
        (panelCount * panelPower) / 1000;

    const roofLimited =
        requiredPanels > maxPanels;

    const requiredCapacity =
        (requiredPanels * panelPower) / 1000;

    const monthlyResults =
        monthlyProfile.map((month, index) => {

            const generation =
                month.averageIrradiance *
                daysInMonth[index] *
                panelArea *
                panelEfficiency *
                panelCount *
                performanceRatio;

            const selfConsumedEnergy =
                Math.min(
                    generation,
                    monthlyConsumption
                );

            const excessGeneration =
                Math.max(
                    generation -
                    monthlyConsumption,
                    0
                );

            const savings =
                selfConsumedEnergy *
                electricityTariff;

            return {
                month: month.month,
                name: month.name,

                averageIrradiance:
                    month.averageIrradiance,

                days:
                    daysInMonth[index],

                generation,

                consumption:
                    monthlyConsumption,

                selfConsumedEnergy,

                excessGeneration,

                savings
            };
        });

    const annualGeneration =
        monthlyResults.reduce(
            (sum, month) =>
                sum + month.generation,
            0
        );

    const annualSelfConsumedEnergy =
        monthlyResults.reduce(
            (sum, month) =>
                sum + month.selfConsumedEnergy,
            0
        );

    const annualExcessGeneration =
        monthlyResults.reduce(
            (sum, month) =>
                sum + month.excessGeneration,
            0
        );

    const annualSavings =
        monthlyResults.reduce(
            (sum, month) =>
                sum + month.savings,
            0
        );

    const installationCost =
        capacity * 60000;

    const paybackPeriod =
        annualSavings > 0
            ? installationCost / annualSavings
            : 0;

    const averageDailyGeneration =
        annualGeneration / 365;

    const averageMonthlyGeneration =
        annualGeneration / 12;

    const annualCoverage =
        annualConsumption > 0
            ? Math.min(
                (
                    annualSelfConsumedEnergy /
                    annualConsumption
                ) * 100,
                100
            )
            : 0;

    return {
        usableArea,

        panelCount,
        maxPanels,
        requiredPanels,

        panelPower,
        panelArea,
        panelEfficiency,

        capacity,
        requiredCapacity,
        roofLimited,

        performanceRatio,

        averageAnnualIrradiance,

        monthlyProfile: monthlyResults,

        dailyGeneration:
            averageDailyGeneration,

        monthlyGeneration:
            averageMonthlyGeneration,

        annualGeneration,

        annualConsumption,

        annualSelfConsumedEnergy,

        annualExcessGeneration,

        annualCoverage,

        installationCost,
        annualSavings,
        paybackPeriod
    };
}


module.exports = {
    calculateSolarAssessment
};