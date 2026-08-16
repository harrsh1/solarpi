const express = require("express");
const axios = require("axios");

const {
    createAssessment
} = require("../controllers/solarcontroller");

const {
    getHistoricalSolarData,
    transformSolarData,
    calculateMonthlyAverages
} = require("../services/nasaservice");

const router = express.Router();

router.post("/assessment", createAssessment);

router.get("/historical-data", async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            Number.isNaN(latitude) ||
            Number.isNaN(longitude)
        ) {
            return res.status(400).json({
                message: "Invalid latitude or longitude"
            });
        }

        const data = await getHistoricalSolarData(
            latitude,
            longitude
        );

        const transformed = transformSolarData(data);

        res.json({
            location: {
                latitude,
                longitude
            },
            records: transformed.length,
            data: transformed.slice(0, 10)
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch NASA POWER data"
        });
    }
});

router.get("/ml-test", async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            Number.isNaN(latitude) ||
            Number.isNaN(longitude)
        ) {
            return res.status(400).json({
                message: "Invalid latitude or longitude"
            });
        }

        const data = await getHistoricalSolarData(
            latitude,
            longitude
        );

        const records = transformSolarData(data);

        const response = await axios.post(
            "${ML_SERVICE_URL}/prepare-data",
            records
        );

        res.json({
            nasaRecords: records.length,
            mlResponse: response.data
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to send data to ML service"
        });
    }
});

router.get("/train-model", async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            Number.isNaN(latitude) ||
            Number.isNaN(longitude)
        ) {
            return res.status(400).json({
                message: "Invalid latitude or longitude"
            });
        }

        const data = await getHistoricalSolarData(
            latitude,
            longitude
        );

        const records = transformSolarData(data);

        const response = await axios.post(
            `${ML_SERVICE_URL}/train`,
            records,
            {
                timeout: 300000
            }
        );

        res.json({
            nasaRecords: records.length,
            training: response.data
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Model training failed"
        });
    }
});

router.get("/forecast-location", async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            Number.isNaN(latitude) ||
            Number.isNaN(longitude)
        ) {
            return res.status(400).json({
                message: "Invalid latitude or longitude"
            });
        }

        const data = await getHistoricalSolarData(
            latitude,
            longitude
        );

        const records = transformSolarData(data);

        const response = await axios.post(
            `${ML_SERVICE_URL}/forecast-location`,
            {
                records
            },
            {
                timeout: 60000
            }
        );

        res.json({
            location: {
                latitude,
                longitude
            },
            predictedIrradiance:
                response.data.predicted_irradiance,
            unit:
                response.data.unit
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Location forecast failed"
        });
    }
});

router.get("/monthly-profile", async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            Number.isNaN(latitude) ||
            Number.isNaN(longitude)
        ) {
            return res.status(400).json({
                message: "Invalid latitude or longitude"
            });
        }

        const nasaData =
            await getHistoricalSolarData(
                latitude,
                longitude
            );

        const records =
            transformSolarData(nasaData);

        const monthlyProfile =
            calculateMonthlyAverages(records);

        res.json({
            location: {
                latitude,
                longitude
            },
            years: 10,
            totalRecords: records.length,
            monthlyProfile
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message:
                "Failed to generate monthly solar profile"
        });
    }
});

module.exports = router;