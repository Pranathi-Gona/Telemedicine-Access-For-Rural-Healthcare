from app.database.database import Base, engine
import app.models  # noqa: F401  (import triggers model registration with Base)

def main():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Done. Tables created (or already existed).")

if __name__ == "__main__":
    main()