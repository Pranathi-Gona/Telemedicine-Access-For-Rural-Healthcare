from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.config.settings import DATABASE_URL

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency (used starting Phase 4) that yields a DB session
    and guarantees it's closed afterwards, even on error."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()