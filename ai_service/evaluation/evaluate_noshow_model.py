import os
import joblib
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score

DATA_DIR = "../datasets/appointment_noshow/processed"
MODELS_DIR = "../models"
OUTPUT_DIR = "."


def load_test_split():
    X_test = pd.read_csv(
        os.path.join(DATA_DIR, "X_test.csv")
    )
    y_test = pd.read_csv(
        os.path.join(DATA_DIR, "y_test.csv")
    ).squeeze()
    return X_test, y_test


def main():
    model = joblib.load(
        os.path.join(MODELS_DIR, "noshow_model_best.joblib")
    )

    label_encoder = joblib.load(
        os.path.join(MODELS_DIR, "noshow_label_encoder.joblib")
    )

    X_test, y_test = load_test_split()

    y_pred = model.predict(X_test)

    # Accuracy
    acc = accuracy_score(y_test, y_pred)

    # Classification report
    report = classification_report(
        y_test,
        y_pred,
        target_names=[str(c) for c in label_encoder.classes_],
        zero_division=0,
    )

    # Confusion matrix
    cm = confusion_matrix(y_test, y_pred)

    print(f"Model: {type(model).__name__}")
    print(f"Accuracy: {acc:.4f}\n")
    print(report)

    # Save classification report
    report_path = os.path.join(
        OUTPUT_DIR,
        "noshow_evaluation_report.txt"
    )

    with open(report_path, "w", encoding="utf-8") as f:
        f.write(f"Model: {type(model).__name__}\n")
        f.write(f"Accuracy: {acc:.4f}\n\n")
        f.write(report)

        f.write("\n\nConfusion Matrix:\n")
        f.write(
            pd.DataFrame(
                cm,
                index=[str(c) for c in label_encoder.classes_],
                columns=[str(c) for c in label_encoder.classes_],
            ).to_string()
        )

    print(f"Saved report to {report_path}")

    # Save numerical confusion matrix
    cm_path = os.path.join(
        OUTPUT_DIR,
        "noshow_confusion_matrix.csv"
    )

    pd.DataFrame(
        cm,
        index=[str(c) for c in label_encoder.classes_],
        columns=[str(c) for c in label_encoder.classes_],
    ).to_csv(cm_path)

    print(f"Saved confusion matrix to {cm_path}")


if __name__ == "__main__":
    main()