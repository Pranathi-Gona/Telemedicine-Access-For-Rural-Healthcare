import json
import time
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, classification_report, top_k_accuracy_score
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

MODEL_DIR = BASE_DIR / "models_fast"
EVAL_DIR = BASE_DIR / "evaluation"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
EVAL_DIR.mkdir(parents=True, exist_ok=True)


print("=" * 70)
print("FAST SYMPTOM DISEASE MODEL TRAINING")
print("=" * 70)

print(f"\nDataset:")
print(DATASET_PATH)


# ============================================================
# 1. LOAD DATASET
# ============================================================

start = time.time()

df = pd.read_csv(DATASET_PATH)

print(f"\nLoaded shape: {df.shape}")
print(f"Load time: {time.time() - start:.2f} seconds")


# ============================================================
# 2. REMOVE DUPLICATES
# ============================================================

print("\nRemoving exact duplicate rows...")

before = len(df)

df = df.drop_duplicates()

after = len(df)

print(f"Removed duplicates: {before - after}")
print(f"Remaining rows: {after}")


# ============================================================
# 3. IDENTIFY TARGET
# ============================================================

TARGET = "diseases"

if TARGET not in df.columns:
    raise ValueError(
        f"Target column '{TARGET}' was not found.\n"
        f"Available columns: {list(df.columns[:20])}"
    )


# ============================================================
# 4. KEEP TOP 30 MOST REPRESENTED DISEASES
# ============================================================

print("\nSelecting top 30 diseases by sample count...")

disease_counts = df[TARGET].value_counts()

top_diseases = disease_counts.head(30).index.tolist()

df = df[df[TARGET].isin(top_diseases)].copy()

print(f"Number of diseases: {df[TARGET].nunique()}")
print(f"Number of rows: {len(df)}")

print("\nSelected diseases:")

for disease, count in df[TARGET].value_counts().items():
    print(f"{disease}: {count}")


# ============================================================
# 5. PREPARE FEATURES
# ============================================================

X = df.drop(columns=[TARGET])
y = df[TARGET]

# Keep only numeric symptom columns
X = X.select_dtypes(include=[np.number])

print(f"\nInitial feature count: {X.shape[1]}")


# ============================================================
# 6. REMOVE CONSTANT FEATURES
# ============================================================

print("\nRemoving constant symptom features...")

nunique = X.nunique()

constant_columns = nunique[nunique <= 1].index.tolist()

if constant_columns:
    X = X.drop(columns=constant_columns)

print(f"Removed constant features: {len(constant_columns)}")
print(f"Final feature count: {X.shape[1]}")


# ============================================================
# 7. CLEAN DATA
# ============================================================

X = X.fillna(0)

# Convert all values to integer binary representation
X = (X > 0).astype(np.int8)


# ============================================================
# 8. ENCODE DISEASE LABELS
# ============================================================

label_encoder = LabelEncoder()

y_encoded = label_encoder.fit_transform(y)

print(f"\nNumber of classes: {len(label_encoder.classes_)}")


# ============================================================
# 9. TRAIN / TEST SPLIT
# ============================================================

print("\nCreating stratified train/test split...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y_encoded,
    test_size=0.20,
    random_state=42,
    stratify=y_encoded,
)

print(f"Training samples: {len(X_train)}")
print(f"Testing samples: {len(X_test)}")


# ============================================================
# 10. TRAIN RANDOM FOREST
# ============================================================

print("\n" + "=" * 70)
print("TRAINING RANDOM FOREST")
print("=" * 70)

start = time.time()

model = RandomForestClassifier(
    n_estimators=100,
    max_depth=25,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1,
    class_weight="balanced_subsample",
)

model.fit(X_train, y_train)

training_time = time.time() - start

print(f"\nTraining completed in: {training_time:.2f} seconds")


# ============================================================
# 11. PREDICTION
# ============================================================

print("\nGenerating predictions...")

y_pred = model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)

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
# 12. TOP-3 / TOP-5 ACCURACY
# ============================================================

top3 = None
top5 = None

if hasattr(model, "predict_proba"):

    probabilities = model.predict_proba(X_test)

    top3 = top_k_accuracy_score(
        y_test,
        probabilities,
        k=3,
        labels=np.arange(len(label_encoder.classes_)),
    )

    top5 = top_k_accuracy_score(
        y_test,
        probabilities,
        k=5,
        labels=np.arange(len(label_encoder.classes_)),
    )


# ============================================================
# 13. DISPLAY RESULTS
# ============================================================

print("\n" + "=" * 70)
print("MODEL RESULTS")
print("=" * 70)

print(f"\nAccuracy      : {accuracy:.4f}")
print(f"Accuracy (%)  : {accuracy * 100:.2f}%")

print(f"\nMacro F1      : {macro_f1:.4f}")
print(f"Weighted F1   : {weighted_f1:.4f}")

if top3 is not None:
    print(f"Top-3 Accuracy: {top3:.4f} ({top3 * 100:.2f}%)")

if top5 is not None:
    print(f"Top-5 Accuracy: {top5:.4f} ({top5 * 100:.2f}%)")


# ============================================================
# 14. CLASSIFICATION REPORT
# ============================================================

report = classification_report(
    y_test,
    y_pred,
    target_names=label_encoder.classes_,
    zero_division=0,
)

print("\n" + "=" * 70)
print("CLASSIFICATION REPORT")
print("=" * 70)

print(report)


# ============================================================
# 15. SAVE MODEL
# ============================================================

print("\nSaving model files...")

joblib.dump(
    model,
    MODEL_DIR / "symptom_model_fast.joblib",
)

joblib.dump(
    label_encoder,
    MODEL_DIR / "disease_label_encoder_fast.joblib",
)

with open(
    MODEL_DIR / "symptom_feature_columns_fast.json",
    "w",
    encoding="utf-8",
) as f:

    json.dump(
        list(X.columns),
        f,
        indent=2,
    )


# ============================================================
# 16. SAVE REPORT
# ============================================================

report_text = f"""
FAST SYMPTOM DISEASE MODEL
==========================

Dataset:
{DATASET_PATH}

Rows after duplicate removal:
{len(df)}

Number of diseases:
{len(label_encoder.classes_)}

Number of features:
{X.shape[1]}

Training samples:
{len(X_train)}

Testing samples:
{len(X_test)}

Training time:
{training_time:.2f} seconds

Accuracy:
{accuracy:.4f}

Accuracy percentage:
{accuracy * 100:.2f}%

Macro F1:
{macro_f1:.4f}

Weighted F1:
{weighted_f1:.4f}

Top-3 Accuracy:
{top3 if top3 is not None else "N/A"}

Top-5 Accuracy:
{top5 if top5 is not None else "N/A"}

Classification Report
=====================

{report}
"""

with open(
    EVAL_DIR / "symptom_model_fast_report.txt",
    "w",
    encoding="utf-8",
) as f:

    f.write(report_text)


# ============================================================
# 17. SAVE MODEL INFORMATION
# ============================================================

choice_text = f"""
FAST MODEL
==========

Algorithm:
Random Forest Classifier

Number of trees:
100

Maximum depth:
25

Minimum samples per leaf:
2

Class weighting:
balanced_subsample

Number of diseases:
{len(label_encoder.classes_)}

Number of features:
{X.shape[1]}

Accuracy:
{accuracy * 100:.2f}%

Macro F1:
{macro_f1:.4f}

Weighted F1:
{weighted_f1:.4f}

Top-3 Accuracy:
{top3 if top3 is not None else "N/A"}

Top-5 Accuracy:
{top5 if top5 is not None else "N/A"}
"""

with open(
    MODEL_DIR / "symptom_model_fast_choice.txt",
    "w",
    encoding="utf-8",
) as f:

    f.write(choice_text)


print("\n" + "=" * 70)
print("TRAINING COMPLETE")
print("=" * 70)

print("\nModel saved to:")
print(MODEL_DIR)

print("\nFiles created:")

print("1. symptom_model_fast.joblib")
print("2. disease_label_encoder_fast.joblib")
print("3. symptom_feature_columns_fast.json")
print("4. symptom_model_fast_choice.txt")

print("\nEvaluation report:")
print(EVAL_DIR / "symptom_model_fast_report.txt")

print("\nYour existing production model was NOT modified.")