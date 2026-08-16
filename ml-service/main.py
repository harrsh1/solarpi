from typing import List

from fastapi import FastAPI
from pydantic import BaseModel

from services.trainer import train_model

from services.predictor import (
    predict_irradiance,
    predict_from_records
)

from services.features import (
    prepare_dataframe,
    create_sequences
)


app = FastAPI(title="SolarPI ML Service")


class HistoricalRecord(BaseModel):
    date: str
    irradiance: float
    temperature: float
    maxTemperature: float
    minTemperature: float
    humidity: float
    precipitation: float


class ForecastRequest(BaseModel):
    features: List[List[float]]


class LocationForecastRequest(BaseModel):
    records: List[HistoricalRecord]


@app.get("/")
def root():
    return {
        "message": "SolarPI ML service is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post("/prepare-data")
def prepare_data(
    records: List[HistoricalRecord]
):
    record_dicts = [
        record.model_dump()
        for record in records
    ]

    df = prepare_dataframe(record_dicts)

    split_index = int(len(df) * 0.8)

    train_df = df.iloc[:split_index].copy()
    test_df = df.iloc[split_index:].copy()

    (
        X_train,
        y_train,
        X_test,
        y_test,
        scaler
    ) = create_sequences(
        train_df,
        test_df
    )

    return {
        "raw_records": len(records),
        "clean_records": len(df),
        "train_records": len(train_df),
        "test_records": len(test_df),
        "X_train_shape": list(X_train.shape),
        "y_train_shape": list(y_train.shape),
        "X_test_shape": list(X_test.shape),
        "y_test_shape": list(y_test.shape)
    }


@app.post("/train")
def train(
    records: List[HistoricalRecord]
):
    result = train_model(records)

    return result


@app.post("/forecast")
def forecast(
    request: ForecastRequest
):
    if len(request.features) != 7:
        return {
            "message": "Exactly 7 days of data are required"
        }

    for day in request.features:
        if len(day) != 8:
            return {
                "message": "Each day must contain exactly 8 features"
            }

    prediction = predict_irradiance(
        request.features
    )

    return {
        "predicted_irradiance": prediction,
        "unit": "kWh/m2/day"
    }


@app.post("/forecast-location")
def forecast_location(
    request: LocationForecastRequest
):
    prediction = predict_from_records(
        [
            record.model_dump()
            for record in request.records
        ]
    )

    return {
        "predicted_irradiance": prediction,
        "unit": "kWh/m2/day"
    }