from app import app

print('SQLALCHEMY_DATABASE_URI =', app.config.get('SQLALCHEMY_DATABASE_URI'))
print('DB_FILE (env default) =', app.config.get('SQLALCHEMY_DATABASE_URI').split('://')[-1])
