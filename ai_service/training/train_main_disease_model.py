import json
import time
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report,
    top_k_accuracy_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parents[1]

DATASET_PATH = (
    BASE_DIR
    / "datasets"
    / "symptom_disease"
    / "dataset2_dhivyeshrk"
    / "Final_Augmented_dataset_Diseases_and_Symptoms.csv"
)

MODEL_DIR = BASE_DIR / "models_main"
EVAL_DIR = BASE_DIR / "evaluation"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
EVAL_DIR.mkdir(parents=True, exist_ok=True)


# ============================================================
# IMPORTANT DISEASES FOR TELEMEDICINE
# ============================================================

REQUESTED_DISEASES = [
    "common cold",
    "influenza",
    "pneumonia",
    "asthma",
    "bronchitis",
    "allergy",
    "sinusitis",
    "migraine",
    "gastritis",
    "food poisoning",
    "diabetes",
    "hypertension",
    "anemia",
    "arthritis",
    "dermatitis",
    "eczema",
    "liver disease",
    "thyroid disorder",
    "heart disease",
    "tuberculosis",
]


# ============================================================
# NORMALIZATION
# ============================================================

def normalize_disease_name(value):
    value = str(value).strip().lower()

    value = value.replace("_", " ")
    value = value.replace("-", " ")

    value = " ".join(value.split())

    return value


# ============================================================
# START
# ============================================================

print("=" * 75)
print("MAIN TELEMEDICINE DISEASE MODEL")
print("=" * 75)

print("\nDataset:")
print(DATASET_PATH)


# ============================================================
# LOAD
# ============================================================

start = time.time()

df = pd.read_csv(DATASET_PATH)

print(f"\nLoaded shape: {df.shape}")
print(f"Load time: {time.time() - start:.2f} seconds")


# ============================================================
# REMOVE DUPLICATES
# ============================================================

print("\nRemoving exact duplicate rows...")

before = len(df)

df = df.drop_duplicates()

print(f"Removed duplicates: {before - len(df)}")
print(f"Remaining rows: {len(df)}")


# ============================================================
# TARGET
# ============================================================

TARGET = "diseases"

if TARGET not in df.columns:
    raise ValueError(
        f"Column '{TARGET}' was not found."
    )


# ============================================================
# CHECK ACTUAL DATASET DISEASE NAMES
# ============================================================

print("\nChecking requested diseases against Dataset 2...")

df["_normalized_disease"] = (
    df[TARGET].map(normalize_disease_name)
)

available = set(
    df["_normalized_disease"].unique()
)

found_diseases = []
missing_diseases = []

for disease in REQUESTED_DISEASES:

    normalized = normalize_disease_name(disease)

    if normalized in available:
        found_diseases.append(normalized)
    else:
        missing_diseases.append(disease)


print("\nFOUND DISEASES:")
for disease in found_diseases:
    print("  ✓", disease)


print("\nNOT FOUND:")
for disease in missing_diseases:
    print("  ✗", disease)


# ============================================================
# SAFETY CHECK
# ============================================================

if len(found_diseases) < 10:
    raise RuntimeError(
        "\nToo few requested diseases were found in Dataset 2. "
        "Training was stopped so that diseases are not silently "
        "substituted with unrelated conditions."
    )


# ============================================================
# FILTER
# ============================================================

df = df[
    df["_normalized_disease"].isin(found_diseases)
].copy()

print("\n" + "=" * 75)
print("SELECTED DATASET")
print("=" * 75)

print(f"\nNumber of selected diseases: {df['_normalized_disease'].nunique()}")
print(f"Number of rows: {len(df)}")


# ============================================================
# DISEASE DISTRIBUTION
# ============================================================

print("\nDisease distribution:")

counts = df["_normalized_disease"].value_counts()

for disease, count in counts.items():
    print(f"{disease}: {count}")


# ============================================================
# REMOVE VERY SMALL CLASSES
# ============================================================

MIN_SAMPLES = 100

small_classes = counts[counts < MIN_SAMPLES].index.tolist()

if small_classes:

    print(
        f"\nRemoving classes with fewer than "
        f"{MIN_SAMPLES} samples:"
    )

    for disease in small_classes:
        print("  -", disease)

    df = df[
        ~df["_normalized_disease"].isin(small_classes)
    ].copy()


# ============================================================
# FEATURES
# ============================================================

X = df.drop(
    columns=[
        TARGET,
        "_normalized_disease",
    ]
)

X = X.select_dtypes(
    include=[np.number]
)

print(
    f"\nInitial feature count: {X.shape[1]}"
)


# ============================================================
# REMOVE CONSTANT FEATURES
# ============================================================

nunique = X.nunique()

constant_columns = nunique[
    nunique <= 1
].index.tolist()

X = X.drop(
    columns=constant_columns
)

print(
    f"Removed constant features: "
    f"{len(constant_columns)}"
)

print(
    f"Final feature count: {X.shape[1]}"
)


# ============================================================
# BINARY SYMPTOMS
# ============================================================

X = X.fillna(0)

X = (X > 0).astype(np.int8)


# ============================================================
# LABEL ENCODING
# ============================================================

label_encoder = LabelEncoder()

y = label_encoder.fit_transform(
    df["_normalized_disease"]
)

print(
    f"\nFinal number of disease classes: "
    f"{len(label_encoder.classes_)}"
)

print("\nFinal classes:")

for disease in label_encoder.classes_:
    print("  -", disease)


# ============================================================
# TRAIN TEST SPLIT
# ============================================================

print("\nCreating stratified train/test split...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y,
)

print(
    f"Training samples: {len(X_train)}"
)

print(
    f"Testing samples: {len(X_test)}"
)


# ============================================================
# RANDOM FOREST
# ============================================================

print("\n" + "=" * 75)
print("TRAINING RANDOM FOREST")
print("=" * 75)

start = time.time()

model = RandomForestClassifier(
    n_estimators=100,
    max_depth=25,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1,
    class_weight="balanced_subsample",
)

model.fit(
    X_train,
    y_train,
)

training_time = time.time() - start

print(
    f"\nTraining completed in "
    f"{training_time:.2f} seconds"
)


# ============================================================
# PREDICTIONS
# ============================================================

y_pred = model.predict(X_test)

accuracy = accuracy_score(
    y_test,
    y_pred,
)

macro_f1 = f1_score(
    y_test,
    y_pred,
    average="macro",
)

weighted_f1 = f1_score(
    y_test,
    y_pred,
    average="weighted",
)


# ============================================================
# TOP K
# ============================================================

top3 = None
top5 = None

if hasattr(model, "predict_proba"):

    probabilities = model.predict_proba(
        X_test
    )

    class_labels = np.arange(
        len(label_encoder.classes_)
    )

    top3 = top_k_accuracy_score(
        y_test,
        probabilities,
        k=3,
        labels=class_labels,
    )

    if len(label_encoder.classes_) >= 5:

        top5 = top_k_accuracy_score(
            y_test,
            probabilities,
            k=5,
            labels=class_labels,
        )


# ============================================================
# RESULTS
# ============================================================

print("\n" + "=" * 75)
print("MODEL RESULTS")
print("=" * 75)

print(
    f"\nAccuracy      : "
    f"{accuracy:.4f}"
)

print(
    f"Accuracy (%)  : "
    f"{accuracy * 100:.2f}%"
)

print(
    f"\nMacro F1      : "
    f"{macro_f1:.4f}"
)

print(
    f"Weighted F1   : "
    f"{weighted_f1:.4f}"
)

if top3 is not None:

    print(
        f"Top-3 Accuracy: "
        f"{top3:.4f} "
        f"({top3 * 100:.2f}%)"
    )

if top5 is not None:

    print(
        f"Top-5 Accuracy: "
        f"{top5:.4f} "
        f"({top5 * 100:.2f}%)"
    )


# ============================================================
# CLASSIFICATION REPORT
# ============================================================

report = classification_report(
    y_test,
    y_pred,
    target_names=label_encoder.classes_,
    zero_division=0,
)

print("\n" + "=" * 75)
print("CLASSIFICATION REPORT")
print("=" * 75)

print(report)


# ============================================================
# SAVE MODEL
# ============================================================

print("\nSaving model...")

joblib.dump(
    model,
    MODEL_DIR / "symptom_model_main.joblib",
)

joblib.dump(
    label_encoder,
    MODEL_DIR / "disease_label_encoder_main.joblib",
)

with open(
    MODEL_DIR / "symptom_feature_columns_main.json",
    "w",
    encoding="utf-8",
) as f:

    json.dump(
        list(X.columns),
        f,
        indent=2,
    )


# ============================================================
# SAVE REPORT
# ============================================================

report_text = f"""
MAIN TELEMEDICINE DISEASE MODEL
================================

Dataset:
{DATASET_PATH}

Requested diseases:
{REQUESTED_DISEASES}

Found diseases:
{found_diseases}

Missing diseases:
{missing_diseases}

Rows after filtering:
{len(df)}

Number of classes:
{len(label_encoder.classes_)}

Feature count:
{X.shape[1]}

Training samples:
{len(X_train)}

Testing samples:
{len(X_test)}

Training time:
{training_time:.2f} seconds

Accuracy:
{accuracy * 100:.2f}%

Macro F1:
{macro_f1:.4f}

Weighted F1:
{weighted_f1:.4f}

Top-3 Accuracy:
{top3}

Top-5 Accuracy:
{top5}

Classification Report
=====================

{report}
"""

with open(
    EVAL_DIR / "main_disease_model_report.txt",
    "w",
    encoding="utf-8",
) as f:

    f.write(report_text)


print("\n" + "=" * 75)
print("TRAINING COMPLETE")
print("=" * 75)

print("\nModel saved to:")

print(MODEL_DIR)

print("\nExisting models were NOT modified.")