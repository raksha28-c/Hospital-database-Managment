import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'hospital.db')
print('DB path:', db_path)
if not os.path.exists(db_path):
    print('Database file not found.')
    exit(1)

conn = sqlite3.connect(db_path)
c = conn.cursor()

# Show tables
c.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = [r[0] for r in c.fetchall()]
print('Tables:', tables)

# Show doctors
if 'Doctors' in tables:
    c.execute('PRAGMA table_info(Doctors)')
    cols = [r[1] for r in c.fetchall()]
    print('Doctor columns:', cols)
    c.execute('SELECT * FROM Doctors')
    rows = c.fetchall()
    print(f'Doctors count: {len(rows)}')
    for r in rows:
        print(r)
else:
    print('No Doctors table found.')

conn.close()