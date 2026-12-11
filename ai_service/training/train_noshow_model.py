import os
import time
import joblib
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

RANDOM_STATE = 42
DATA_DIR = "../datasets/appointment_noshow/processed"
MODELS_DIR = "../models"


def load_split():
    X_train = pd.read_csv(os.path.join(DATA_DIR, "X_train.csv"))
    X_test = pd.read_csv(os.path.join(DATA_DIR, "X_test.csv"))
    y_train = pd.read_csv(os.path.join(DATA_DIR, "y_train.csv")).squeeze()
    y_test = pd.read_csv(os.path.join(DATA_DIR, "y_test.csv")).squeeze()
    return X_train, X_test, y_train, y_test


# class_weight='balanced' matters here: no-show data is typically imbalanced
# (most appointments are attended), so without this a model can reach high
# accuracy by just always predicting "will show up" — useless for the actual goal.
CANDIDATES = {
    "logistic_regression": LogisticRegression(max_iter=1000, random_state=RANDOM_STATE, class_weight="balanced"),
    "decision_tree": DecisionTreeClassifier(random_state=RANDOM_STATE, class_weight="balanced"),
    "random_forest": RandomForestClassifier(n_estimators=200, random_state=RANDOM_STATE, class_weight="balanced"),
}


def main():
    os.makedirs(MODELS_DIR, exist_ok=True)
    X_train, X_test, y_train, y_test = load_split()
    print(f"Training on {X_train.shape[0]} rows, {X_train.shape[1]} features")
    print(f"Class balance in training data:\n{y_train.value_counts(normalize=True)}\n")

    results = {}
    for name, model in CANDIDATES.items():
        start = time.time()
        model.fit(X_train, y_train)
        elapsed = time.time() - start

        train_acc = accuracy_score(y_train, model.predict(X_train))
        test_acc = accuracy_score(y_test, model.predict(X_test))
        results[name] = {"model": model, "train_acc": train_acc, "test_acc": test_acc, "seconds": elapsed}

        print(f"{name}: train_acc={train_acc:.4f}  test_acc={test_acc:.4f}  ({elapsed:.1f}s)")
        joblib.dump(model, os.path.join(MODELS_DIR, f"noshow_{name}.joblib"))

    best_name = max(results, key=lambda n: results[n]["test_acc"])
    print(f"\nBest by test accuracy: {best_name} ({results[best_name]['test_acc']:.4f})")
    print("NOTE: for an imbalanced target like no-show, accuracy alone can be misleading — "
          "Phase 20 will look at precision/recall/F1 per class before this choice is final.")

    joblib.dump(results[best_name]["model"], os.path.join(MODELS_DIR, "noshow_model_best.joblib"))
    with open(os.path.join(MODELS_DIR, "noshow_model_choice.txt"), "w") as f:
        f.write(f"{best_name}\ntest_accuracy={results[best_name]['test_acc']:.4f}\n")


if __name__ == "__main__":
    main()