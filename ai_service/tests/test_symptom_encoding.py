from sklearn.preprocessing import MultiLabelBinarizer


def test_multi_hot_symptom_encoding_shape():
    symptoms_raw = ["fever, cough", "headache", "fever, headache, nausea"]
    symptom_lists = [[s.strip().lower() for s in row.split(",")] for row in symptoms_raw]

    mlb = MultiLabelBinarizer()
    encoded = mlb.fit_transform(symptom_lists)

    assert encoded.shape[0] == 3
    assert set(mlb.classes_) == {"fever", "cough", "headache", "nausea"}


def test_unrecognized_symptom_produces_all_zero_row():
    symptom_lists = [["fever", "cough"]]
    mlb = MultiLabelBinarizer()
    mlb.fit(symptom_lists)

    unseen = mlb.transform([["totally unknown symptom"]])
    assert unseen.sum() == 0  # this is exactly what ai_service.py's honest-fallback check relies on