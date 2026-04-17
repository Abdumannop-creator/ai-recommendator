import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

conn = psycopg2.connect(
    host="localhost",
    port=5432,
    user="postgres",
    password="postgresql123",
    database="postgres"
)
conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
cur = conn.cursor()

cur.execute("SELECT 1 FROM pg_database WHERE datname='ai_education'")
exists = cur.fetchone()

if not exists:
    cur.execute("CREATE DATABASE ai_education")
    print("ai_education bazasi yaratildi!")
else:
    print("ai_education bazasi allaqachon mavjud.")

cur.close()
conn.close()
