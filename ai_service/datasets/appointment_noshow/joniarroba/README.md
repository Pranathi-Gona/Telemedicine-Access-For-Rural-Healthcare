\# Dataset: Medical Appointment No Shows



\- \*\*Kaggle URL:\*\* https://www.kaggle.com/datasets/joniarroba/noshowappointments

\- \*\*Author:\*\* joniarroba

\- \*\*License:\*\* CC BY-NC-SA 4.0

\- \*\*Downloaded:\*\* 2026-09-23

\- \*\*Purpose:\*\* Appointment no-show prediction for the telemedicine appointment-management feature

\- \*\*Rows / Columns:\*\* 110,527 rows / 14 columns



\- \*\*Columns:\*\*

&#x20; - `PatientId` — float64

&#x20; - `AppointmentID` — int64

&#x20; - `Gender` — str

&#x20; - `ScheduledDay` — str

&#x20; - `AppointmentDay` — str

&#x20; - `Age` — int64

&#x20; - `Neighbourhood` — str

&#x20; - `Scholarship` — int64

&#x20; - `Hipertension` — int64

&#x20; - `Diabetes` — int64

&#x20; - `Alcoholism` — int64

&#x20; - `Handcap` — int64

&#x20; - `SMS\_received` — int64

&#x20; - `No-show` — str



\- \*\*Missing values:\*\* None

\- \*\*Duplicates:\*\* 0 duplicate rows



\- \*\*Target variable:\*\* `No-show`



\- \*\*Class balance:\*\*

&#x20; - `No` — 88,208 records (79.81%)

&#x20; - `Yes` — 22,319 records (20.19%)

&#x20; - Total — 110,527 records (100%)

&#x20; - The target is moderately imbalanced, with substantially more attended appointments than no-shows.



\- \*\*Age cleaning check:\*\*

&#x20; The real inspection shows that `Age` is already stored as `int64` and contains no missing values. Therefore, the previously reported Age-cleaning concern was not reproduced in the raw inspection and is not recorded as an observed missing-value or datatype problem.



\- \*\*Limitations noted:\*\*

&#x20; - The dataset represents historical appointment behavior and may not exactly represent patients using the Nabha telemedicine system.

&#x20; - `PatientId` and `AppointmentID` are identifiers and should not be used as predictive features.

&#x20; - `ScheduledDay` and `AppointmentDay` are stored as strings and require date/time preprocessing.

&#x20; - The source contains spelling conventions such as `Hipertension` and `Handcap`; these should be handled consistently during preprocessing.

&#x20; - The target variable is moderately imbalanced (79.81% `No` vs. 20.19% `Yes`), so accuracy alone should not be used to evaluate the no-show model.

&#x20; - A no-show prediction should be treated as an appointment-management decision-support signal, not as a definitive statement about an individual patient's behavior.

