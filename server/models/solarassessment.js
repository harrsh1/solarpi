const mongoose = require("mongoose");

const solarAssessmentSchema = new mongoose.Schema(
    {
        location: {
            name: String,
            latitude: Number,
            longitude: Number
        },

        roof: {
            area: Number,
            usablePercentage: Number
        },

        energy: {
            monthlyConsumption: Number,
            electricityTariff: Number
        },

        system: {
            panelCount: Number,
            panelPower: Number,
            capacity: Number
        },

        generation: {
            daily: Number,
            monthly: Number,
            annual: Number
        },

        financial: {
            installationCost: Number,
            annualSavings: Number,
            paybackPeriod: Number
        },
        monthlyProfile: [
            {
                month: Number,
                name: String,
                averageIrradiance: Number,
                days: Number,
                generation: Number,
                consumption: Number,
                savings: Number
            }
        ],
        annualSelfConsumedEnergy: Number,
        annualExcessGeneration: Number,
        annualCoverage: Number
        
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "SolarAssessment",
    solarAssessmentSchema
);