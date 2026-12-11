# Import every model so Base.metadata is aware of all tables when
# create_all() runs, and so `from app.models import X` works everywhere else.
from app.models.user import User
from app.models.patient import Patient
from app.models.doctor import Doctor, DoctorAvailability
from app.models.appointment import Appointment
from app.models.consultation import Consultation, ConsultationNote
from app.models.medical_record import MedicalRecord
from app.models.prescription import Prescription, PrescriptionItem
from app.models.message import Message
from app.models.notification import Notification
from app.models.review import Review
from app.models.audit_log import AuditLog
from app.models.ai_assessment import AIAssessment

__all__ = [
    "User", "Patient", "Doctor", "DoctorAvailability", "Appointment",
    "Consultation", "ConsultationNote", "MedicalRecord", "Prescription",
    "PrescriptionItem", "Message", "Notification", "Review", "AuditLog",
    "AIAssessment",
]