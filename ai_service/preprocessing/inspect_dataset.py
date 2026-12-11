import sys
import pandas as pd


def inspect(csv_path: str, label_column: str = None):
    print(f"Inspecting: {csv_path}\n")
    df = pd.read_csv(csv_path)

    print(f"Shape: {df.shape[0]} rows, {df.shape[1]} columns\n")

    print("Columns and dtypes:")
    print(df.dtypes)
    print()

    print("Missing values per column:")
    missing = df.isnull().sum()
    print(missing[missing > 0] if missing.sum() > 0 else "None")
    print()

    duplicate_count = df.duplicated().sum()
    print(f"Duplicate rows: {duplicate_count}\n")

    if label_column and label_column in df.columns:
        print(f"Class balance for '{label_column}':")
        counts = df[label_column].value_counts()
        print(counts)
        print(f"\nNumber of distinct classes: {df[label_column].nunique()}")
    elif label_column:
        print(f"Column '{label_column}' not found — check the actual column name from the dtypes list above.")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python inspect_dataset.py <path_to_csv> [label_column]")
        sys.exit(1)
    path = sys.argv[1]
    label = sys.argv[2] if len(sys.argv) > 2 else None
    inspect(path, label)