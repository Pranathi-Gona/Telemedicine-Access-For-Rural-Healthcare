# Dataset: Diseases and Symptoms Dataset

## Dataset Information

- **Kaggle URL:** https://www.kaggle.com/datasets/dhivyeshrk/diseases-and-symptoms-dataset
- **Author:** DHIVYESH R K
- **Downloaded:** 2026-09-23
- **Purpose:** Candidate symptom → disease classification dataset for experimentation and model comparison.

## License

The Kaggle page identifies the dataset under the World Bank Dataset Terms of Use. The license/terms should be reviewed before redistribution or publication of the dataset or derived artifacts.

## Inspection Results

The dataset was inspected using:

`preprocessing/inspect_dataset.py`

### Shape

- **Rows:** 246,945
- **Columns:** 378

### Columns and Data Types

- `diseases` — str
- Remaining **377 columns** — int64

The 377 symptom columns represent binary symptom features.

### Missing Values

- **Missing values:** None

### Duplicate Records

- **Duplicate rows:** 57,298

This is an important data-quality issue and must be addressed before model training.

## Class Balance

The dataset contains:

**773 disease classes**

Actual class-distribution inspection produced:

| Minimum samples per disease | Number of diseases |
| --------------------------: | -----------------: |
|                       ≥ 100 |                443 |
|                        ≥ 50 |                527 |
|                        ≥ 20 |                607 |
|                        ≥ 10 |                677 |
|                         ≥ 5 |                721 |
|                         < 5 |                 52 |

### Distribution Summary

- **Minimum class size:** 1
- **25th percentile:** 30
- **Median:** 168
- **75th percentile:** 505
- **Maximum:** 1,219
- **Mean:** 319.46
- **Standard deviation:** 351.69

## Feature Representation

The dataset contains **377 binary symptom features**.

The inspected symptom columns contain only:

- `0`
- `1`

This makes the dataset structurally convenient for traditional machine-learning algorithms.

## Limitations

- The dataset contains **773 disease classes**, which is considerably larger than Dataset 1.
- **57,298 duplicate rows** were found.
- There is substantial class imbalance.
- **52 disease classes have fewer than 5 records**, including classes with only one record.
- Very rare classes cannot be reliably evaluated using ordinary train/test splits.
- The dataset is described as artificially generated and should not be treated as a clinically validated dataset.
- Using all 773 classes directly would require careful preprocessing, class filtering, and evaluation.
- The dataset should not be blindly merged with Dataset 1 because its symptom representation and label structure differ.

## Initial Assessment

The dataset is technically valuable because of its 377 binary symptom features and large number of records.

However, the actual inspection revealed substantial duplicate records and class imbalance.

Therefore, it is **not selected as the primary dataset for the first model**.

It is retained as a **secondary experimental dataset** for possible future model comparison after appropriate preprocessing and class filtering.
