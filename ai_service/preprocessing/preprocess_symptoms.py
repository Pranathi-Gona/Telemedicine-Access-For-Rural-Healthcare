import os
import json
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, MultiLabelBinarizer

RANDOM_STATE = 42

# IMPORTANT: update this to the real filename from your Phase 17 download —
# Kaggle authors name files inconsistently, so this placeholder will not run as-is.
INPUT_CSV = "../datasets/symptom_disease/dataset1_kundanbedmutha/Healthcare.csv"
OUTPUT_DIR = "../datasets/symptom_disease/processed"
ARTIFACTS_DIR = "../models"


def load_data(path):
    df = pd.read_csv(path)
    print(f"Loaded {df.shape[0]} rows, {df.shape[1]} columns")
    return df


def clean_data(df):
    before = len(df)
    df = df.drop_duplicates()
    print(f"Dropped {before - len(df)} duplicate rows")

    required = ["Symptoms", "Disease"]
    missing_required = [c for c in required if c not in df.columns]
    if missing_required:
        raise ValueError(
            f"Expected columns {missing_required} not found. "
            f"Actual columns: {list(df.columns)}. Update this script's column names to match your real file."
        )

    before = len(df)
    df = df.dropna(subset=required)
    print(f"Dropped {before - len(df)} rows with missing Symptoms/Disease")

    if "Patient_ID" in df.columns:
        df = df.drop(columns=["Patient_ID"])  # identifier, not predictive

    return df


def engineer_features(df):
    # Symptoms is a comma-separated string -> multi-hot encode into one binary
    # column per distinct symptom, which is what a classical classifier needs.
    df["symptom_list"] = df["Symptoms"].apply(
        lambda s: [x.strip().lower() for x in str(s).split(",") if x.strip()]
    )

    mlb = MultiLabelBinarizer()
    symptom_features = mlb.fit_transform(df["symptom_list"])
    symptom_df = pd.DataFrame(
        symptom_features, columns=[f"symptom_{c}" for c in mlb.classes_], index=df.index
    )
    print(f"Found {len(mlb.classes_)} distinct symptoms across the dataset")

    feature_df = pd.concat([df.drop(columns=["Symptoms", "symptom_list"]), symptom_df], axis=1)

    if "Gender" in feature_df.columns:
        feature_df = pd.get_dummies(feature_df, columns=["Gender"], prefix="gender")

    return feature_df, mlb


def encode_target(df):
    label_encoder = LabelEncoder()
    df["Disease_encoded"] = label_encoder.fit_transform(df["Disease"])
    print(f"Encoded {len(label_encoder.classes_)} disease classes")
    return df, label_encoder


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)

    df = load_data(INPUT_CSV)
    df = clean_data(df)
    df, mlb = engineer_features(df)
    df, label_encoder = encode_target(df)

    feature_cols = [c for c in df.columns if c not in ["Disease", "Disease_encoded"]]
    X = df[feature_cols]
    y = df["Disease_encoded"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y
    )

    X_train.to_csv(os.path.join(OUTPUT_DIR, "X_train.csv"), index=False)
    X_test.to_csv(os.path.join(OUTPUT_DIR, "X_test.csv"), index=False)
    y_train.to_csv(os.path.join(OUTPUT_DIR, "y_train.csv"), index=False)
    y_test.to_csv(os.path.join(OUTPUT_DIR, "y_test.csv"), index=False)

    joblib.dump(mlb, os.path.join(ARTIFACTS_DIR, "symptom_binarizer.joblib"))
    joblib.dump(label_encoder, os.path.join(ARTIFACTS_DIR, "disease_label_encoder.joblib"))
    with open(os.path.join(ARTIFACTS_DIR, "symptom_feature_columns.json"), "w") as f:
        json.dump(feature_cols, f)

    print(f"\nTrain: {X_train.shape}, Test: {X_test.shape}")
    print("Preprocessing complete. Artifacts saved to", ARTIFACTS_DIR)


if __name__ == "__main__":
    main()