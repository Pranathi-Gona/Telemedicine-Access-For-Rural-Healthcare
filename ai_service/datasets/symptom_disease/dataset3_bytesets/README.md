# Dataset: Indian Healthcare Symptom-Disease Mapping Dataset

## Dataset Information

- **Kaggle URL:** https://www.kaggle.com/datasets/bytesets/indian-healthcare-symptom-disease-mapping-dataset
- **Author:** ByteSets
- **Downloaded:** 2026-09-23
- **Purpose:** Supporting healthcare knowledge and contextual information for the AI Health Assistant, particularly Indian regional and language-related context.

## License

- **License:** CC BY 4.0

Attribution should be retained when using this dataset or derived material.

## Inspection Results

The inspected CSV file was:

`Indian-Healthcare-Symptom-Disease-Dataset - Sheet1 (2).csv`

### Shape

- **Rows:** 517
- **Columns:** 6

### Columns and Data Types

| Column                    | Data Type |
| ------------------------- | --------- |
| `Symptom`                 | str       |
| `Possible Diseases`       | str       |
| `Severity`                | str       |
| `Average Duration (days)` | int64     |
| `Common in Region`        | str       |
| `Language Availability`   | str       |

### Missing Values

- **Missing values:** None

### Duplicate Records

- **Duplicate rows:** 0

## Structure

The dataset contains:

- **505 unique symptoms**
- **502 unique `Possible Diseases` combinations**

The `Possible Diseases` field contains disease combinations rather than one consistent disease target.

Therefore, this dataset is not treated as a conventional supervised multiclass classification dataset.

## Severity Distribution

| Severity | Records |
| -------- | ------: |
| Moderate |     269 |
| Mild     |     150 |
| Severe   |      98 |

## Regional Distribution

| Region      | Records |
| ----------- | ------: |
| Pan-India   |     461 |
| North India |      24 |
| Urban India |      17 |
| Rural India |      14 |
| South India |       1 |

## Language Information

The dataset contains language-availability information involving languages such as:

- English
- Hindi
- Punjabi
- Tamil
- Telugu
- Kannada
- Malayalam
- Bengali
- Marathi
- Urdu

## Limitations

- The dataset is not suitable as the sole supervised disease-classification training dataset.
- `Possible Diseases` contains combinations of possible diseases rather than a single consistent classification target.
- The dataset is relatively small at 517 records.
- The dataset should not be treated as a clinically validated diagnostic knowledge base.
- Regional and language information should be used as contextual information rather than as medical evidence.

## Initial Assessment

This dataset is retained as a **supporting healthcare knowledge/context layer**.

It can potentially be used after the ML model produces a predicted/possible condition to retrieve:

- severity
- average duration
- regional context
- language availability

The dataset will not be merged row-by-row with the supervised ML training dataset.
