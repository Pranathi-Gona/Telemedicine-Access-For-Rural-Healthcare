# Dataset: Healthcare Symptoms–Disease Classification

## Dataset Information

- **Kaggle URL:** https://www.kaggle.com/datasets/kundanbedmutha/healthcare-symptomsdisease-classification-dataset
- **Author:** kundanbedmutha
- **Downloaded:** 2026-09-23
- **Purpose:** Symptom → disease classification for the AI Health Assistant feature.

## License

The Kaggle dataset information should be retained as the source for the dataset's licensing terms. The dataset description identifies the dataset as synthetic. The Kaggle page should be checked again before any redistribution of the raw dataset or trained artifacts.

## Inspection Results

The dataset was inspected using:

`preprocessing/inspect_dataset.py`

### Shape

- **Rows:** 25,000
- **Columns:** 6

### Columns and Data Types

| Column          | Data Type | Description                         |
| --------------- | --------- | ----------------------------------- |
| `Patient_ID`    | int64     | Patient identifier                  |
| `Age`           | int64     | Patient age                         |
| `Gender`        | str       | Patient gender                      |
| `Symptoms`      | str       | Comma-separated symptom information |
| `Symptom_Count` | int64     | Number of symptoms                  |
| `Disease`       | str       | Disease/classification target       |

### Missing Values

- **Missing values:** None

### Duplicate Records

- **Duplicate rows:** 0

## Class Balance

The dataset contains **30 disease classes**.

Observed disease counts range approximately from:

- **Minimum:** 782 records
- **Maximum:** 911 records

Examples from the inspection:

- **Anxiety:** 911 records
- **Asthma:** 782 records

The classes are therefore comparatively balanced for a multiclass classification problem.

## Additional Inspection Findings

### Age

- **Minimum age:** 1
- **Maximum age:** 90
- **Mean age:** 45.30224
- **Median age:** 45

### Symptoms

The `Symptoms` column contains comma-separated symptom text.

The inspection identified **28 unique symptoms**, including:

- abdominal pain
- anxiety
- appetite loss
- back pain
- blurred vision
- chest pain
- cough
- depression
- diarrhea
- dizziness
- fatigue
- fever
- headache
- insomnia
- joint pain
- muscle pain
- nausea
- rash
- runny nose
- shortness of breath
- sneezing
- sore throat
- sweating
- swelling
- tremors
- vomiting
- weight gain
- weight loss

## Limitations

- The dataset is synthetic and should not be treated as a clinically validated medical dataset.
- It contains only 30 disease classes and therefore does not represent all possible diseases.
- `Symptoms` is stored as comma-separated text and requires preprocessing before machine-learning use.
- `Patient_ID` is an identifier and should not be used as a predictive feature.
- The model trained using this dataset should be treated as a decision-support/triage prototype and not as a replacement for professional medical diagnosis.

## Initial Assessment

Based on the actual inspection, this dataset is suitable for the project's **initial symptom → disease classification experiment** because it has:

- 25,000 records
- 30 manageable disease classes
- no missing values
- no duplicate rows
- comparatively balanced disease classes
- structured patient information
- a manageable symptom vocabulary

It is therefore selected as the **primary supervised ML dataset** for the initial AI Health Assistant model.
