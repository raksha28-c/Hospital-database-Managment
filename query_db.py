from app import app, db, Doctor

with app.app_context():
    print('Using DB URI:', app.config.get('SQLALCHEMY_DATABASE_URI'))
    doctors = Doctor.query.all()
    print('Doctor count via SQLAlchemy:', len(doctors))
    for d in doctors:
        print(d.to_dict())
