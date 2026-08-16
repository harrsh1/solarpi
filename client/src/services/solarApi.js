import axios from "axios";

const solarApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/solar`,
    timeout: 60000
});

export const createSolarAssessment = (payload) =>
    solarApi.post("/assessment", payload);