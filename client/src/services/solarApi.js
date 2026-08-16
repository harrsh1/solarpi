import axios from "axios";

const solarApi = axios.create({
    baseURL: "https://solarpi-api.onrender.com/api/solar",
    timeout: 60000
});

export const createSolarAssessment = (payload) =>
    solarApi.post("/assessment", payload);