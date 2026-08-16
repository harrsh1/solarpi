import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler


FEATURE_COLUMNS = [
    "irradiance",
    "temperature",
    "maxTemperature",
    "minTemperature",
    "humidity",
    "precipitation",
    "sinDay",
    "cosDay"
]


def prepare_dataframe(records):
    df = pd.DataFrame(records)

    df["date"] = pd.to_datetime(
        df["date"],
        format="%Y%m%d"
    )

    df = df.sort_values("date").reset_index(drop=True)

    df["month"] = df["date"].dt.month

    df["dayOfYear"] = df["date"].dt.dayofyear

    df["sinDay"] = np.sin(
        2 * np.pi * df["dayOfYear"] / 365
    )

    df["cosDay"] = np.cos(
        2 * np.pi * df["dayOfYear"] / 365
    )

    df = df[
        df["irradiance"] >= 0
    ].copy()

    df = df.dropna().reset_index(drop=True)

    return df


def create_sequences(
    train_df,
    test_df,
    sequence_length=7
):
    scaler = MinMaxScaler()

    train_scaled = scaler.fit_transform(
        train_df[FEATURE_COLUMNS]
    )

    test_scaled = scaler.transform(
        test_df[FEATURE_COLUMNS]
    )

    X_train = []
    y_train = []

    for i in range(
        sequence_length,
        len(train_scaled)
    ):
        X_train.append(
            train_scaled[
                i - sequence_length:i
            ]
        )

        y_train.append(
            train_scaled[i][0]
        )

    X_test = []
    y_test = []

    combined = np.concatenate(
        [train_scaled[-sequence_length:], test_scaled]
    )

    for i in range(
        sequence_length,
        len(combined)
    ):
        X_test.append(
            combined[
                i - sequence_length:i
            ]
        )

        y_test.append(
            combined[i][0]
        )

    X_train = np.array(X_train)
    y_train = np.array(y_train)

    X_test = np.array(X_test)
    y_test = np.array(y_test)

    return (
        X_train,
        y_train,
        X_test,
        y_test,
        scaler
    )