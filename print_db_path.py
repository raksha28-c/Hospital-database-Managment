from app import app, db
import os
with app.app_context():
    print('engine.url:', db.engine.url)
    db_file = db.engine.url.database
    print('engine.url.database:', db_file)
    if db_file:
        print('abs path:', os.path.abspath(db_file))
