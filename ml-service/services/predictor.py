import os
import numpy as np
import torch

from models.solar_lstm import SolarLSTM


MODEL_PATH = os.path.join(
    "models",
    "solar_forecaster.pth"
)


def load_model():
    checkpoint = torch.load(
        MODEL_PATH,
        map_location="cpu",
        weights_only=False
    )

    model = SolarLSTM(
        input_size=checkpoint["input_size"],
        hidden_size=64,
        num_layers=2,
        dropout=0.2
    )

    model.load_state_dict(
        checkpoint["model_state_dict"]
    )

    model.eval()

    return model, checkpoint["scaler"]


def predict_irradiance(features):
    model, scaler = load_model()

    features = np.array(
        features,
        dtype=np.float32
    )

    scaled_features = scaler.transform(features)

    tensor = torch.tensor(
        scaled_features,
        dtype=torch.float32
    ).unsqueeze(0)

    with torch.no_grad():
        prediction = model(tensor)

    prediction = prediction.numpy().reshape(-1, 1)

    dummy = np.zeros(
        (1, scaled_features.shape[1])
    )

    dummy[0, 0] = prediction[0, 0]

    actual_value = scaler.inverse_transform(
        dummy
    )[0, 0]

    return float(actual_value)


def predict_from_records(records):
    from services.features import prepare_dataframe

    df = prepare_dataframe(records)

    if len(df) < 7:
        raise ValueError(
            "At least 7 valid records are required"
        )

    latest = df.tail(7).copy()

    features = [
        "irradiance",
        "temperature",
        "maxTemperature",
        "minTemperature",
        "humidity",
        "precipitation",
        "sinDay",
        "cosDay"
    ]

    values = latest[features].values.tolist()

    return predict_irradiance(values)