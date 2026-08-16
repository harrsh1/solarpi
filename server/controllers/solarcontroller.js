const SolarAssessment = require("../models/solarassessment");

const {
    calculateSolarAssessment
} = require("../services/solarservice");


const createAssessment = async (req, res) => {
    try {
        const {
            location,
            roofArea,
            usablePercentage,
            monthlyConsumption,
            electricityTariff
        } = req.body;

        if (
            !location ||
            typeof location.latitude !== "number" ||
            typeof location.longitude !== "number"
        ) {
            return res.status(400).json({
                message: "Valid location with latitude and longitude is required"
            });
        }

        const result = await calculateSolarAssessment({
            roofArea,
            usablePercentage,
            monthlyConsumption,
            electricityTariff,
            latitude: location.latitude,
            longitude: location.longitude
        });

        const assessment = await SolarAssessment.create({
            location,

            roof: {
                area: roofArea,
                usablePercentage
            },

            energy: {
                monthlyConsumption,
                electricityTariff
            },

            system: {
                panelCount: result.panelCount,
                panelPower: result.panelPower,
                capacity: result.capacity
            },

            generation: {
                daily: result.dailyGeneration,
                monthly: result.monthlyGeneration,
                annual: result.annualGeneration
            },

            financial: {
                installationCost: result.installationCost,
                annualSavings: result.annualSavings,
                paybackPeriod: result.paybackPeriod
            },
            monthlyProfile: result.monthlyProfile,

            annualSelfConsumedEnergy:
                result.annualSelfConsumedEnergy,

            annualExcessGeneration:
                result.annualExcessGeneration,

            annualCoverage:
                result.annualCoverage
        });

        res.status(201).json({
            ...assessment.toObject(),

            predictedIrradiance: null,

            performanceRatio:
                result.performanceRatio,

            monthlyProfile:
                result.monthlyProfile
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create solar assessment",
            error: error.message
        });
    }
};


module.exports = {
    createAssessment
};