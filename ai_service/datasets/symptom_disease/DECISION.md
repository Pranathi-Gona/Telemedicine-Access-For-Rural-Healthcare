# Symptom Dataset Selection

## Candidates Inspected

1. Dataset 1 — `kundanbedmutha`
2. Dataset 2 — `dhivyeshrk`
3. Dataset 3 — `bytesets`

All three candidates were inspected using the project's dataset inspection process.

---

# Decision

## Primary ML Dataset

**Dataset 1 — kundanbedmutha**

Selected for the initial supervised symptom → disease classification model.

## Supporting Knowledge Dataset

**Dataset 3 — bytesets**

Selected as a supporting symptom/context knowledge dataset.

## Secondary Experimental Dataset

**Dataset 2 — dhivyeshrk**

Retained for possible future model experimentation and comparison.

---

# Reasoning

## Dataset 1 — Primary ML Dataset

The actual inspection found:

- 25,000 records
- 6 columns
- 30 disease classes
- 0 missing values
- 0 duplicate rows
- approximately 782–911 records per disease
- 28 unique symptoms

The disease classes are comparatively balanced and the number of classes is manageable for an initial academic triage/decision-support model.

The `Symptoms` field requires preprocessing because symptoms are stored as comma-separated text.

The main limitation is that the dataset is synthetic and covers only 30 diseases.

---

## Dataset 2 — Secondary Experimental Dataset

The actual inspection found:

- 246,945 records
- 378 columns
- 773 disease classes
- 377 binary symptom features
- 0 missing values
- 57,298 duplicate rows

The class distribution is highly uneven:

- 443 diseases have ≥100 records
- 527 diseases have ≥50 records
- 607 diseases have ≥20 records
- 677 diseases have ≥10 records
- 721 diseases have ≥5 records
- 52 diseases have <5 records

Although the binary symptom representation is useful for traditional ML, the combination of duplicates, rare disease classes, and 773 total classes makes it more complicated for the first project model.

It is therefore retained for a later experimental comparison rather than used as the primary model dataset.

---

## Dataset 3 — Supporting Dataset

The actual inspection found:

- 517 records
- 6 columns
- 0 missing values
- 0 duplicate rows
- 505 unique symptoms
- 502 possible-disease combinations

It contains additional contextual information:

- severity
- average duration
- region
- language availability

Because the `Possible Diseases` field contains combinations rather than a single consistent classification target, the dataset is not suitable for direct multiclass classification training.

It is therefore used as a supporting knowledge/context dataset.

---

# Why the Datasets Are Not Blindly Combined

The three datasets have different structures:

### Dataset 1

```text
Patient information
+
comma-separated symptoms
→
one disease
```
