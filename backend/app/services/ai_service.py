import os
import json
import re
import difflib
import joblib
import numpy as np
from typing import List, Optional


# ============================================================
# MODEL PATH
# ============================================================

_THIS_DIR = os.path.dirname(os.path.abspath(__file__))

# backend/app/services
#       -> backend/app
#       -> backend
#       -> telemedicine-nabha
#       -> ai_service/models_main
AI_MODELS_DIR = os.path.join(
    _THIS_DIR,
    "..",
    "..",
    "..",
    "ai_service",
    "models_main",
)


# ============================================================
# MODEL ARTIFACTS
# ============================================================

_model = None
_label_encoder = None
_feature_columns = None
_feature_lookup = None


def _load_artifacts():
    """
    Load the final main telemedicine ML model.

    The model was trained using:
        Dataset 2
        Selected important diseases
        Random Forest
        55 final symptom features
    """

    global _model
    global _label_encoder
    global _feature_columns
    global _feature_lookup

    if _model is not None:
        return

    _model = joblib.load(
        os.path.join(
            AI_MODELS_DIR,
            "symptom_model_main.joblib",
        )
    )

    _label_encoder = joblib.load(
        os.path.join(
            AI_MODELS_DIR,
            "disease_label_encoder_main.joblib",
        )
    )

    with open(
        os.path.join(
            AI_MODELS_DIR,
            "symptom_feature_columns_main.json",
        ),
        "r",
        encoding="utf-8",
    ) as f:
        _feature_columns = json.load(f)

    # Normalized lookup for matching patient/frontend
    # symptom names with Dataset-2 feature names.
    _feature_lookup = {
        _normalize_text(feature): feature
        for feature in _feature_columns
    }


# ============================================================
# TEXT NORMALIZATION
# ============================================================

def _normalize_text(value: str) -> str:
    """
    Normalize symptom text for matching.

    Examples:
        "High Fever" -> "high fever"
        "head-ache"  -> "head ache"
        "Cough "     -> "cough"
    """

    value = str(value).strip().lower()

    value = value.replace("_", " ")
    value = value.replace("-", " ")

    value = re.sub(r"[^\w\s]", " ", value)
    value = re.sub(r"\s+", " ", value)

    return value.strip()


# ============================================================
# COMMON SYMPTOM ALIASES
# ============================================================

SYMPTOM_ALIASES = {

    # Fever
    "high fever": "fever",
    "mild fever": "fever",
    "temperature": "fever",
    "raised temperature": "fever",

    # Headache
    "head ache": "headache",
    "head pain": "headache",

    # Breathing
    "breathing difficulty": "difficulty breathing",
    "breathing problem": "difficulty breathing",
    "breathing problems": "difficulty breathing",
    "breathlessness": "shortness of breath",
    "difficulty in breathing": "difficulty breathing",

    # Stomach
    "stomach ache": "stomach pain",
    "stomachache": "stomach pain",
    "belly pain": "abdominal pain",
    "tummy pain": "abdominal pain",

    # Vomiting
    "throwing up": "vomiting",
    "throw up": "vomiting",

    # Diarrhea
    "diarrhoea": "diarrhea",
    "loose motion": "diarrhea",
    "loose motions": "diarrhea",
    "loose stools": "diarrhea",

    # Body pain
    "body ache": "body pain",
    "body aches": "body pain",

    # Joint pain
    "joint ache": "joint pain",
    "joint aches": "joint pain",

    # Throat
    "throat pain": "sore throat",

    # Skin
    "skin rash": "rash",

    # Dizziness
    "feeling dizzy": "dizziness",
}


# ============================================================
# DISEASE -> SPECIALTY
# ============================================================

DISEASE_TO_SPECIALTY = {

    # --------------------------------------------------------
    # Final main model diseases
    # --------------------------------------------------------

    "allergy": "Allergist",
    "anemia": "General Physician",
    "asthma": "Pulmonologist",
    "common cold": "General Physician",
    "eczema": "Dermatologist",
    "gastritis": "Gastroenterologist",
    "liver disease": "Gastroenterologist",
    "migraine": "Neurologist",
    "pneumonia": "Pulmonologist",

    # --------------------------------------------------------
    # Existing disease mappings
    # Kept for compatibility / future expansion
    # --------------------------------------------------------

    "Allergy": "Allergist",
    "Anemia": "General Physician",
    "Anxiety": "Psychiatrist",
    "Arthritis": "Rheumatologist",
    "Asthma": "Pulmonologist",
    "Bronchitis": "Pulmonologist",
    "COVID-19": "General Physician",
    "Chronic Kidney Disease": "Nephrologist",
    "Common Cold": "General Physician",
    "Dementia": "Neurologist",
    "Depression": "Psychiatrist",
    "Dermatitis": "Dermatologist",
    "Diabetes": "Endocrinologist",
    "Epilepsy": "Neurologist",
    "Food Poisoning": "General Physician",
    "Gastritis": "Gastroenterologist",
    "Heart Disease": "Cardiologist",
    "Hypertension": "Cardiologist",
    "IBS": "Gastroenterologist",
    "Influenza": "General Physician",
    "Liver Disease": "Gastroenterologist",
    "Migraine": "Neurologist",
    "Obesity": "Endocrinologist",
    "Parkinson's": "Neurologist",
    "Pneumonia": "Pulmonologist",
    "Sinusitis": "ENT Specialist",
    "Stroke": "Neurologist",
    "Thyroid Disorder": "Endocrinologist",
    "Tuberculosis": "Pulmonologist",
    "Ulcer": "Gastroenterologist",

    # --------------------------------------------------------
    # Future Dataset-2 expansion mappings
    # --------------------------------------------------------

    "cystitis": "Urologist",
    "vulvodynia": "Gynecologist",
    "nose disorder": "ENT Specialist",
    "complex regional pain syndrome": "Neurologist",
    "spondylosis": "Orthopedic Specialist",
    "hypoglycemia": "Endocrinologist",
    "conjunctivitis due to allergy": "Ophthalmologist",
    "vaginal cyst": "Gynecologist",
    "esophagitis": "Gastroenterologist",
    "peripheral nerve disorder": "Neurologist",
    "gastrointestinal hemorrhage": "Gastroenterologist",
    "diverticulitis": "Gastroenterologist",
    "acute bronchitis": "Pulmonologist",
    "infectious gastroenteritis": "Gastroenterologist",
    "fungal infection of the hair": "Dermatologist",
    "sprain or strain": "Orthopedic Specialist",
    "spontaneous abortion": "Gynecologist",
    "gout": "Rheumatologist",
    "marijuana abuse": "Psychiatrist",
    "arthritis of the hip": "Orthopedic Specialist",
    "strep throat": "ENT Specialist",
    "injury to the arm": "Orthopedic Specialist",
    "bursitis": "Orthopedic Specialist",
    "acute pancreatitis": "Gastroenterologist",
    "spinal stenosis": "Orthopedic Specialist",
    "injury to the leg": "Orthopedic Specialist",
    "noninfectious gastroenteritis": "Gastroenterologist",

    # Default
    "default": "General Physician",
}


# ============================================================
# EMERGENCY SYMPTOMS
# ============================================================

EMERGENCY_SYMPTOMS = {
    "chest pain",
    "difficulty breathing",
    "shortness of breath",
    "severe bleeding",
    "loss of consciousness",
    "unconsciousness",
    "stroke symptoms",
    "severe head injury",
    "seizure",
    "suicidal thoughts",
}


# ============================================================
# EMERGENCY CHECK
# ============================================================

def _check_emergency(normalized_symptoms):
    """
    Emergency detection happens BEFORE ML prediction.
    """

    symptom_set = set(normalized_symptoms)

    emergency_hit = EMERGENCY_SYMPTOMS.intersection(
        symptom_set
    )

    return emergency_hit


# ============================================================
# SYMPTOM FEATURE MATCHING
# ============================================================

def _match_symptom_to_feature(
    symptom: str,
    feature_lookup: dict,
):
    """
    Match a user-provided symptom to one of the model's
    trained symptom features.

    Matching order:

    1. Exact match
    2. Alias match
    3. Conservative fuzzy match
    """

    normalized = _normalize_text(symptom)

    if not normalized:
        return None

    # --------------------------------------------------------
    # Exact match
    # --------------------------------------------------------

    if normalized in feature_lookup:
        return feature_lookup[normalized]

    # --------------------------------------------------------
    # Alias match
    # --------------------------------------------------------

    alias = SYMPTOM_ALIASES.get(normalized)

    if alias:

        alias = _normalize_text(alias)

        if alias in feature_lookup:
            return feature_lookup[alias]

    # --------------------------------------------------------
    # Conservative fuzzy matching
    # --------------------------------------------------------

    candidates = list(feature_lookup.keys())

    matches = difflib.get_close_matches(
        normalized,
        candidates,
        n=1,
        cutoff=0.90,
    )

    if matches:
        return feature_lookup[matches[0]]

    return None


# ============================================================
# MAIN AI ASSESSMENT
# ============================================================

def assess_symptoms(
    symptoms: List[str],
    age: Optional[int] = None,
    gender: Optional[str] = None,
) -> dict:

    # ========================================================
    # 1. NORMALIZE INPUT
    # ========================================================

    normalized = [
        _normalize_text(s)
        for s in symptoms
        if s and str(s).strip()
    ]

    # Remove duplicates while preserving order.
    normalized = list(
        dict.fromkeys(normalized)
    )

    # ========================================================
    # 2. EMERGENCY CHECK
    # ========================================================

    emergency_hit = _check_emergency(
        normalized
    )

    if emergency_hit:

        return {
            "predicted_category": None,
            "suggested_specialty": None,
            "risk_indication": "emergency",
            "confidence": None,
            "top_predictions": [],
            "recognized_symptoms": [],
            "unrecognized_symptoms": list(
                emergency_hit
            ),
            "recommended_action": (
                "One or more of your symptoms may indicate "
                "a medical emergency. Please contact emergency "
                "services or go to the nearest hospital immediately. "
                "This assessment does not replace emergency care."
            ),
            "model_used": False,
        }

    # ========================================================
    # 3. EMPTY SYMPTOM CHECK
    # ========================================================

    if not normalized:

        return {
            "predicted_category": None,
            "suggested_specialty": None,
            "risk_indication": "unknown",
            "confidence": None,
            "top_predictions": [],
            "recognized_symptoms": [],
            "unrecognized_symptoms": [],
            "recommended_action": (
                "Please select at least one symptom "
                "to get an assessment."
            ),
            "model_used": False,
        }

    # ========================================================
    # 4. LOAD MODEL
    # ========================================================

    try:

        _load_artifacts()

    except Exception as error:

        return {
            "predicted_category": None,
            "suggested_specialty": None,
            "risk_indication": "unknown",
            "confidence": None,
            "top_predictions": [],
            "recognized_symptoms": [],
            "unrecognized_symptoms": normalized,
            "recommended_action": (
                "The AI assessment service is temporarily "
                "unavailable. Please search for a doctor directly."
            ),
            "model_used": False,
            "error": str(error),
        }

    # ========================================================
    # 5. CREATE FEATURE LOOKUP
    # ========================================================

    feature_lookup = _feature_lookup

    if not feature_lookup:

        feature_lookup = {
            _normalize_text(feature): feature
            for feature in _feature_columns
        }

    # ========================================================
    # 6. CREATE MODEL INPUT
    # ========================================================

    row = {
        feature: 0
        for feature in _feature_columns
    }

    recognized_symptoms = []
    unrecognized_symptoms = []

    # ========================================================
    # 7. MAP USER SYMPTOMS TO MODEL FEATURES
    # ========================================================

    for symptom in normalized:

        matched_feature = _match_symptom_to_feature(
            symptom,
            feature_lookup,
        )

        if matched_feature:

            row[matched_feature] = 1

            if matched_feature not in recognized_symptoms:

                recognized_symptoms.append(
                    matched_feature
                )

        else:

            unrecognized_symptoms.append(
                symptom
            )

    # ========================================================
    # 8. NO RECOGNIZED SYMPTOMS
    # ========================================================

    if not recognized_symptoms:

        return {
            "predicted_category": None,
            "suggested_specialty": None,
            "risk_indication": "unknown",
            "confidence": None,
            "top_predictions": [],
            "recognized_symptoms": [],
            "unrecognized_symptoms": (
                unrecognized_symptoms
            ),
            "recommended_action": (
                "None of the selected symptoms were recognized "
                "by the assessment model. Please try different "
                "symptoms, or search for a doctor directly."
            ),
            "model_used": False,
        }

    # ========================================================
    # 9. CREATE NUMPY MODEL INPUT
    # ========================================================
    #
    # Pandas is intentionally NOT used here.
    # Windows Application Control is blocking the installed
    # Pandas native DLLs, while NumPy and scikit-learn work.
    #
    # The feature order is kept EXACTLY the same as the
    # trained model's feature_columns file.
    # ========================================================

    X = np.array(
        [
            [
                row[feature]
                for feature in _feature_columns
            ]
        ],
        dtype=float,
    )

    # ========================================================
    # 10. PREDICT DISEASE
    # ========================================================

    prediction = _model.predict(X)[0]

    disease = _label_encoder.inverse_transform(
        [prediction]
    )[0]

    # ========================================================
    # 11. SPECIALIST
    # ========================================================

    specialty = DISEASE_TO_SPECIALTY.get(
        disease,
        DISEASE_TO_SPECIALTY["default"],
    )

    # ========================================================
    # 12. CONFIDENCE + TOP 3
    # ========================================================

    confidence = None
    top_predictions = []

    if hasattr(_model, "predict_proba"):

        probabilities = _model.predict_proba(X)[0]

        top_indices = (
            probabilities.argsort()[::-1][:3]
        )

        for index in top_indices:

            predicted_disease = (
                _label_encoder.inverse_transform(
                    [index]
                )[0]
            )

            score = float(
                probabilities[index]
            )

            predicted_specialty = (
                DISEASE_TO_SPECIALTY.get(
                    predicted_disease,
                    DISEASE_TO_SPECIALTY["default"],
                )
            )

            top_predictions.append(
                {
                    "disease": predicted_disease,
                    "confidence": score,
                    "specialty": predicted_specialty,
                }
            )

        confidence = float(
            probabilities[prediction]
        )

    # ========================================================
    # 13. CONFIDENCE / RISK INDICATION
    # ========================================================

    if confidence is None:

        risk_indication = "unknown"

    elif confidence < 0.40:

        risk_indication = "uncertain"

    else:

        risk_indication = "low"

    # ========================================================
    # 14. RECOMMENDED ACTION
    # ========================================================

    recommended_action = (
        "This is an AI-generated preliminary assessment "
        "and is not a medical diagnosis. Consider consulting "
        "a qualified healthcare professional for proper "
        "evaluation and diagnosis."
    )

    # ========================================================
    # 15. FINAL RESPONSE
    # ========================================================

    return {
        "predicted_category": disease,
        "suggested_specialty": specialty,
        "risk_indication": risk_indication,
        "confidence": confidence,

        # Top-3 predictions
        "top_predictions": top_predictions,

        # Transparency/debugging
        "recognized_symptoms": recognized_symptoms,
        "unrecognized_symptoms": unrecognized_symptoms,

        "recommended_action": recommended_action,

        "model_used": True,
    }