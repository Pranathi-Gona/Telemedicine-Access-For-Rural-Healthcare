import getpass
from app.database.database import SessionLocal
from app.models.user import User, UserRole, UserStatus
from app.auth.security import hash_password


def main():
    email = input("Admin email: ").strip()
    password = getpass.getpass("Admin password (min 8 chars): ")

    db = SessionLocal()
    try:
        if db.query(User).filter(User.email == email).first():
            print("A user with this email already exists.")
            return

        admin = User(
            email=email,
            password_hash=hash_password(password),
            role=UserRole.ADMIN,
            status=UserStatus.ACTIVE,
            preferred_language="en",
        )
        db.add(admin)
        db.commit()
        print(f"Admin account created for {email}.")
    finally:
        db.close()


if __name__ == "__main__":
    main()