import os
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

RANDOM_STATE = 42

INPUT_CSV = "../datasets/appointment_noshow/KaggleV2-May-2016.csv"
OUTPUT_DIR = "../datasets/appointment_noshow/processed"
ARTIFACTS_DIR = "../models"


def load_data(path):
    df = pd.read_csv(path)
    print(f"Loaded {df.shape[0]} rows, {df.shape[1]} columns")
    return df


def clean_data(df):
    # The original Kaggle column names have known typos — renaming for clarity.
    df = df.rename(columns={
        "Hipertension": "Hypertension",
        "Handcap": "Handicap",
        "No-show": "NoShow",
    })

    before = len(df)
    df = df.drop_duplicates()
    print(f"Dropped {before - len(df)} duplicate rows")

    if "Age" in df.columns:
        before = len(df)
        # Provisional cutoff based on secondhand reports of invalid values (-1) and
        # extreme outliers (115). Re-check df['Age'].describe() on your real data
        # before trusting this threshold.
        df = df[(df["Age"] >= 0) & (df["Age"] <= 100)]
        print(f"Dropped {before - len(df)} rows with Age outside [0, 100] — verify this against your real data")

    return df


def engineer_features(df):
    df["ScheduledDay"] = pd.to_datetime(df["ScheduledDay"])
    df["AppointmentDay"] = pd.to_datetime(df["AppointmentDay"])

    df["waiting_days"] = (df["AppointmentDay"] - df["ScheduledDay"]).dt.days
    df["waiting_days"] = df["waiting_days"].clip(lower=0)  # guard against timestamp artifacts

    df["appointment_weekday"] = df["AppointmentDay"].dt.dayofweek

    # Neighbourhood dropped for simplicity (high cardinality, low reusability across
    # a fresh region like Nabha anyway) — PatientId/AppointmentID are identifiers, not signal.
    drop_cols = [c for c in ["PatientId", "AppointmentID", "ScheduledDay", "AppointmentDay", "Neighbourhood"] if c in df.columns]
    df = df.drop(columns=drop_cols)

    if "Gender" in df.columns:
        df = pd.get_dummies(df, columns=["Gender"], prefix="gender")

    return df


def encode_target(df):
    label_encoder = LabelEncoder()
    df["NoShow_encoded"] = label_encoder.fit_transform(df["NoShow"])
    print("Target classes:", dict(zip(label_encoder.classes_, label_encoder.transform(label_encoder.classes_))))
    return df, label_encoder


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)

    df = load_data(INPUT_CSV)
    df = clean_data(df)
    df = engineer_features(df)
    df, label_encoder = encode_target(df)

    feature_cols = [c for c in df.columns if c not in ["NoShow", "NoShow_encoded"]]
    X = df[feature_cols]
    y = df["NoShow_encoded"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )

    X_train.to_csv(os.path.join(OUTPUT_DIR, "X_train.csv"), index=False)
    X_test.to_csv(os.path.join(OUTPUT_DIR, "X_test.csv"), index=False)
    y_train.to_csv(os.path.join(OUTPUT_DIR, "y_train.csv"), index=False)
    y_test.to_csv(os.path.join(OUTPUT_DIR, "y_test.csv"), index=False)

    joblib.dump(label_encoder, os.path.join(ARTIFACTS_DIR, "noshow_label_encoder.joblib"))

    print(f"\nTrain: {X_train.shape}, Test: {X_test.shape}")
    print("Preprocessing complete. Artifacts saved to", ARTIFACTS_DIR)


if __name__ == "__main__":
    main()