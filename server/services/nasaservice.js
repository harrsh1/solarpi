const axios = require("axios");

const NASA_URL =
    "https://power.larc.nasa.gov/api/temporal/daily/point";


async function getHistoricalSolarData(latitude, longitude) {
    const response = await axios.get(NASA_URL, {
        params: {
            parameters:
                "ALLSKY_SFC_SW_DWN,T2M,T2M_MAX,T2M_MIN,RH2M,PRECTOTCORR",
            community: "RE",
            longitude,
            latitude,
            start: "20160101",
            end: "20251231",
            format: "JSON",
            "time-standard": "LST"
        },
        timeout: 60000
    });

    return response.data;
}


function transformSolarData(data) {
    const parameters = data.properties.parameter;

    const solar =
        parameters.ALLSKY_SFC_SW_DWN;

    const temperature =
        parameters.T2M;

    const maxTemperature =
        parameters.T2M_MAX;

    const minTemperature =
        parameters.T2M_MIN;

    const humidity =
        parameters.RH2M;

    const precipitation =
        parameters.PRECTOTCORR;

    const dates = Object.keys(solar);

    return dates
        .map((date) => ({
            date,
            irradiance: solar[date],
            temperature: temperature[date],
            maxTemperature: maxTemperature[date],
            minTemperature: minTemperature[date],
            humidity: humidity[date],
            precipitation: precipitation[date]
        }))
        .filter((record) =>
            record.irradiance !== -999 &&
            record.temperature !== -999 &&
            record.maxTemperature !== -999 &&
            record.minTemperature !== -999 &&
            record.humidity !== -999 &&
            record.precipitation !== -999
        );
}


function calculateMonthlyAverages(records) {
    const months = Array.from(
        { length: 12 },
        () => []
    );

    for (const record of records) {
        const month =
            Number(record.date.substring(4, 6));

        if (month >= 1 && month <= 12) {
            months[month - 1].push(
                record.irradiance
            );
        }
    }

    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
    ];

    return months.map((values, index) => {
        const average =
            values.length > 0
                ? values.reduce(
                    (sum, value) => sum + value,
                    0
                ) / values.length
                : 0;

        return {
            month: index + 1,
            name: monthNames[index],
            averageIrradiance: average,
            records: values.length
        };
    });
}


module.exports = {
    getHistoricalSolarData,
    transformSolarData,
    calculateMonthlyAverages
};