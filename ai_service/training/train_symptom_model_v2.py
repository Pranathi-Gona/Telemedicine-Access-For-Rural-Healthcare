import json
import os
import time
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import ExtraTreesClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, f1_score, top_k_accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.svm import LinearSVC


# ============================================================
# PATHS
# ============================================================

THIS_DIR = Path(__file__).resolve().parent
AI_SERVICE_DIR = THIS_DIR.parent

DATASET_PATH = (
    AI_SERVICE_DIR
    / "datasets"
    / "symptom_disease"
    / "dataset2_dhivyeshrk"
    / "Final_Augmented_dataset_Diseases_and_Symptoms.csv"
)

OUTPUT_DIR = AI_SERVICE_DIR / "models_v2"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

REPORT_PATH = AI_SERVICE_DIR / "evaluation" / "symptom_model_v2_comparison.txt"
REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)


# ============================================================
# SETTINGS
# ============================================================

# Only diseases with enough examples to learn a useful pattern.
MIN_SAMPLES_PER_CLASS = 100

# Same held-out test split for every model.
TEST_SIZE = 0.20
RANDOM_STATE = 42


# ============================================================
# LOAD DATA
# ============================================================

print("=" * 70)
print("SYMPTOM MODEL V2 — DATASET 2")
print("=" * 70)

print(f"\nDataset:")
print(DATASET_PATH)

if not DATASET_PATH.exists():
    raise FileNotFoundError(f"Dataset not found: {DATASET_PATH}")

start = time.time()

df = pd.read_csv(DATASET_PATH)

print(f"\nLoaded shape: {df.shape}")
print(f"Load time: {time.time() - start:.1f} seconds")


# ============================================================
# CLEAN DATA
# ============================================================

target = "diseases"

if target not in df.columns:
    raise ValueError(f"Target column '{target}' not found.")

print("\nRemoving exact duplicate rows...")

before = len(df)

df = df.drop_duplicates().reset_index(drop=True)

removed = before - len(df)

print(f"Removed duplicates: {removed}")
print(f"Remaining rows: {len(df)}")


# ============================================================
# REMOVE RARE DISEASE CLASSES
# ============================================================

print("\nDisease distribution before filtering:")

class_counts = df[target].value_counts()

print(f"Total diseases: {len(class_counts)}")
print(f"Minimum class size: {class_counts.min()}")
print(f"Maximum class size: {class_counts.max()}")

valid_diseases = class_counts[
    class_counts >= MIN_SAMPLES_PER_CLASS
].index

df = df[df[target].isin(valid_diseases)].reset_index(drop=True)

print(
    f"\nKeeping diseases with >= {MIN_SAMPLES_PER_CLASS} samples."
)

print(f"Remaining diseases: {df[target].nunique()}")
print(f"Remaining rows: {len(df)}")


# ============================================================
# FEATURES
# ============================================================

X = df.drop(columns=[target])
y_raw = df[target].astype(str).str.strip()

# Make sure symptom columns are numeric binary values.
X = X.apply(pd.to_numeric, errors="coerce").fillna(0)

# Remove constant features.
nunique = X.nunique()

constant_columns = nunique[nunique <= 1].index.tolist()

if constant_columns:
    print(
        f"\nRemoving {len(constant_columns)} constant symptom columns."
    )
    X = X.drop(columns=constant_columns)

print(f"Final feature count: {X.shape[1]}")
print(f"Final row count: {X.shape[0]}")


# ============================================================
# LABEL ENCODING
# ============================================================

label_encoder = LabelEncoder()

y = label_encoder.fit_transform(y_raw)

print(f"Number of disease classes: {len(label_encoder.classes_)}")


# ============================================================
# TRAIN / TEST SPLIT
# ============================================================

print("\nCreating stratified train/test split...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=TEST_SIZE,
    random_state=RANDOM_STATE,
    stratify=y,
)

print(f"Train shape: {X_train.shape}")
print(f"Test shape: {X_test.shape}")


# ============================================================
# MODELS
# ============================================================

models = {
    "logistic_regression": LogisticRegression(
        max_iter=1000,
        class_weight="balanced",
        solver="saga",
        n_jobs=-1,
        random_state=RANDOM_STATE,
    ),

    "linear_svm": LinearSVC(
        C=1.0,
        class_weight="balanced",
        max_iter=5000,
        random_state=RANDOM_STATE,
    ),

    "random_forest": RandomForestClassifier(
        n_estimators=100,
        class_weight="balanced_subsample",
        n_jobs=-1,
        random_state=RANDOM_STATE,
        max_depth=None,
        min_samples_leaf=1,
    ),

    "extra_trees": ExtraTreesClassifier(
        n_estimators=100,
        class_weight="balanced",
        n_jobs=-1,
        random_state=RANDOM_STATE,
        max_depth=None,
        min_samples_leaf=1,
    ),
}


# ============================================================
# TRAIN + EVALUATE
# ============================================================

results = {}

print("\n" + "=" * 70)
print("MODEL TRAINING")
print("=" * 70)

for model_name, model in models.items():

    print(f"\n{'-' * 70}")
    print(f"Training: {model_name}")
    print(f"{'-' * 70}")

    start = time.time()

    model.fit(X_train, y_train)

    train_time = time.time() - start

    print(f"Training completed in {train_time / 60:.2f} minutes")

    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    macro_f1 = f1_score(
        y_test,
        predictions,
        average="macro",
        zero_division=0,
    )

    weighted_f1 = f1_score(
        y_test,
        predictions,
        average="weighted",
        zero_division=0,
    )

    print(f"Accuracy:    {accuracy:.4f}")
    print(f"Macro F1:    {macro_f1:.4f}")
    print(f"Weighted F1: {weighted_f1:.4f}")

    # --------------------------------------------------------
    # Top-K accuracy where possible
    # --------------------------------------------------------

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

        print(f"Top-3 Accuracy: {top3:.4f}")
        print(f"Top-5 Accuracy: {top5:.4f}")

    results[model_name] = {
        "model": model,
        "accuracy": accuracy,
        "macro_f1": macro_f1,
        "weighted_f1": weighted_f1,
        "top3_accuracy": top3,
        "top5_accuracy": top5,
        "train_time_seconds": train_time,
    }


# ============================================================
# SELECT BEST MODEL
# ============================================================

# Macro F1 is prioritized because the dataset has many disease classes.
best_name = max(
    results,
    key=lambda name: (
        results[name]["macro_f1"],
        results[name]["accuracy"],
    ),
)

best = results[best_name]

print("\n" + "=" * 70)
print("BEST MODEL")
print("=" * 70)

print(f"Model: {best_name}")
print(f"Accuracy: {best['accuracy']:.4f}")
print(f"Macro F1: {best['macro_f1']:.4f}")
print(f"Weighted F1: {best['weighted_f1']:.4f}")

if best["top3_accuracy"] is not None:
    print(f"Top-3 Accuracy: {best['top3_accuracy']:.4f}")
    print(f"Top-5 Accuracy: {best['top5_accuracy']:.4f}")


# ============================================================
# SAVE BEST MODEL TO models_v2
# ============================================================

best_model = best["model"]

joblib.dump(
    best_model,
    OUTPUT_DIR / "symptom_model_v2_best.joblib",
)

joblib.dump(
    label_encoder,
    OUTPUT_DIR / "disease_label_encoder_v2.joblib",
)

feature_columns = list(X.columns)

with open(
    OUTPUT_DIR / "symptom_feature_columns_v2.json",
    "w",
    encoding="utf-8",
) as f:
    json.dump(feature_columns, f, indent=2)


# Save model choice.
with open(
    OUTPUT_DIR / "symptom_model_v2_choice.txt",
    "w",
    encoding="utf-8",
) as f:

    f.write(f"Best model: {best_name}\n")
    f.write(f"Accuracy: {best['accuracy']:.6f}\n")
    f.write(f"Macro F1: {best['macro_f1']:.6f}\n")
    f.write(f"Weighted F1: {best['weighted_f1']:.6f}\n")

    if best["top3_accuracy"] is not None:
        f.write(
            f"Top-3 Accuracy: {best['top3_accuracy']:.6f}\n"
        )
        f.write(
            f"Top-5 Accuracy: {best['top5_accuracy']:.6f}\n"
        )


# ============================================================
# DETAILED REPORT
# ============================================================

report_lines = []

report_lines.append("SYMPTOM MODEL V2 — DATASET 2")
report_lines.append("=" * 70)
report_lines.append("")
report_lines.append(f"Dataset: {DATASET_PATH}")
report_lines.append(f"Original rows: {before}")
report_lines.append(f"Duplicates removed: {removed}")
report_lines.append(f"Rows after duplicate removal: {len(df)}")
report_lines.append(
    f"Minimum samples per class: {MIN_SAMPLES_PER_CLASS}"
)
report_lines.append(
    f"Disease classes used: {len(label_encoder.classes_)}"
)
report_lines.append(f"Features used: {len(feature_columns)}")
report_lines.append("")
report_lines.append("MODEL COMPARISON")
report_lines.append("-" * 70)

for name, result in results.items():

    report_lines.append("")
    report_lines.append(name)
    report_lines.append(
        f"Accuracy: {result['accuracy']:.6f}"
    )
    report_lines.append(
        f"Macro F1: {result['macro_f1']:.6f}"
    )
    report_lines.append(
        f"Weighted F1: {result['weighted_f1']:.6f}"
    )

    if result["top3_accuracy"] is not None:
        report_lines.append(
            f"Top-3 Accuracy: {result['top3_accuracy']:.6f}"
        )
        report_lines.append(
            f"Top-5 Accuracy: {result['top5_accuracy']:.6f}"
        )

    report_lines.append(
        f"Training time: "
        f"{result['train_time_seconds'] / 60:.2f} minutes"
    )

report_lines.append("")
report_lines.append("=" * 70)
report_lines.append(f"BEST MODEL: {best_name}")
report_lines.append(
    f"Accuracy: {best['accuracy']:.6f}"
)
report_lines.append(
    f"Macro F1: {best['macro_f1']:.6f}"
)
report_lines.append(
    f"Weighted F1: {best['weighted_f1']:.6f}"
)

with open(
    REPORT_PATH,
    "w",
    encoding="utf-8",
) as f:
    f.write("\n".join(report_lines))


print("\n" + "=" * 70)
print("SAVED")
print("=" * 70)

print(f"Model directory:")
print(OUTPUT_DIR)

print(f"\nReport:")
print(REPORT_PATH)

print("\nIMPORTANT:")
print("The existing models/ directory was NOT modified.")
print("The new model is stored under models_v2/.")

print("\nTraining completed.")