from sqlalchemy import text
from app.database.database import engine

def main():
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT DATABASE(), VERSION();"))
            db_name, version = result.fetchone()
            print(f"Connected successfully.")
            print(f"Database: {db_name}")
            print(f"MySQL version: {version}")
    except Exception as e:
        print("Connection FAILED.")
        print(f"Error: {e}")

if __name__ == "__main__":
    main()