from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config.settings import FRONTEND_ORIGIN
from app.middleware.error_handler import (
    http_exception_handler,
    validation_exception_handler,
    unhandled_exception_handler,
)
from app.routers import (
    health, auth, patients, doctors, appointments,
    medical_records, notifications, prescriptions, admin, consultations, messages, ai,
)

app = FastAPI(
    title="Telemedicine Nabha API",
    description="Backend API for Telemedicine Access for Rural Healthcare in Nabha",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, unhandled_exception_handler)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(doctors.router)
app.include_router(appointments.router)
app.include_router(medical_records.router)
app.include_router(notifications.router)
app.include_router(prescriptions.router)
app.include_router(admin.router)
app.include_router(consultations.router)
app.include_router(messages.router)
app.include_router(ai.router)