import os

import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

from models.solar_lstm import SolarLSTM
from services.features import (
    prepare_dataframe,
    create_sequences
)


def train_model(records):
    record_dicts = [
        record.model_dump()
        if hasattr(record, "model_dump")
        else record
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

    X_train = torch.tensor(
        X_train,
        dtype=torch.float32
    )

    y_train = torch.tensor(
        y_train,
        dtype=torch.float32
    )

    X_test = torch.tensor(
        X_test,
        dtype=torch.float32
    )

    y_test = torch.tensor(
        y_test,
        dtype=torch.float32
    )

    train_dataset = TensorDataset(
        X_train,
        y_train
    )

    train_loader = DataLoader(
        train_dataset,
        batch_size=32,
        shuffle=False
    )

    model = SolarLSTM(
        input_size=8,
        hidden_size=64,
        num_layers=2,
        dropout=0.2
    )

    criterion = nn.MSELoss()

    optimizer = torch.optim.Adam(
        model.parameters(),
        lr=0.001
    )

    epochs = 30

    model.train()

    for epoch in range(epochs):
        total_loss = 0

        for X_batch, y_batch in train_loader:
            optimizer.zero_grad()

            predictions = model(X_batch)

            loss = criterion(
                predictions,
                y_batch
            )

            loss.backward()

            optimizer.step()

            total_loss += loss.item()

        average_loss = (
            total_loss / len(train_loader)
        )

        print(
            f"Epoch {epoch + 1}/{epochs} "
            f"- Loss: {average_loss:.6f}"
        )

    model.eval()

    with torch.no_grad():
        predictions = model(X_test)

    predictions = predictions.numpy()
    actual = y_test.numpy()

    mae = np.mean(
        np.abs(predictions - actual)
    )

    rmse = np.sqrt(
        np.mean(
            (predictions - actual) ** 2
        )
    )

    os.makedirs(
        "models",
        exist_ok=True
    )

    torch.save(
        {
            "model_state_dict":
                model.state_dict(),

            "scaler":
                scaler,

            "input_size":
                8,

            "sequence_length":
                7
        },
        "models/solar_forecaster.pth"
    )

    return {
        "train_records": len(train_df),
        "test_records": len(test_df),
        "training_samples": len(X_train),
        "test_samples": len(X_test),
        "mae": float(mae),
        "rmse": float(rmse),
        "model_path":
            "models/solar_forecaster.pth"
    }