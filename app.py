import os
from datetime import date, datetime, timedelta
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity, get_jwt
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func, inspect, text
from sqlalchemy.exc import OperationalError
from werkzeug.security import check_password_hash, generate_password_hash
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "change-me-replace-this")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

DB_TYPE = os.getenv("DB_TYPE", "sqlite").lower()
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "hospitalDB")
DB_FILE = os.getenv("DB_FILE", "hospital.db")
DATABASE_URL = os.getenv("DATABASE_URL")

if DATABASE_URL:
    app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URL
elif DB_TYPE == "sqlite":
    app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{DB_FILE}"
else:
    app.config["SQLALCHEMY_DATABASE_URI"] = (
        f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    )

jwt = JWTManager(app)
db = SQLAlchemy(app)


class User(db.Model):
    __tablename__ = "Users"
    user_id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True, nullable=False)
    email = db.Column(db.String(150), nullable=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), nullable=False, default="staff")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "user_id": self.user_id,
            "username": self.username,
            "email": self.email,
            "role": self.role,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Doctor(db.Model):
    __tablename__ = "Doctors"
    doctor_id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    specialty = db.Column(db.String(100), nullable=True)
    department = db.Column(db.String(100), nullable=True)
    contact_info = db.Column(db.String(100), nullable=True)
    availability = db.Column(db.String(100), nullable=True)
    consultation_fee = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    token_limit = db.Column(db.Integer, nullable=False, default=100)

    def to_dict(self):
        return {
            "doctor_id": self.doctor_id,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "specialty": self.specialty,
            "department": self.department,
            "contact_info": self.contact_info,
            "availability": self.availability,
            "consultation_fee": float(self.consultation_fee or 0),
            "token_limit": self.token_limit,
        }


class Patient(db.Model):
    __tablename__ = "Patients"
    patient_id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    dob = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(1), nullable=True)
    contact_info = db.Column(db.String(100), nullable=True)
    income_group_card = db.Column(db.String(100), nullable=False, default="General")
    insurance_scheme = db.Column(db.String(150), nullable=True)

    def to_dict(self):
        return {
            "patient_id": self.patient_id,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "dob": self.dob.isoformat() if self.dob else None,
            "gender": self.gender,
            "contact_info": self.contact_info,
            "income_group_card": self.income_group_card,
            "insurance_scheme": self.insurance_scheme,
        }


class Appointment(db.Model):
    __tablename__ = "Appointments"
    appointment_id = db.Column(db.Integer, primary_key=True)
    doctor_id = db.Column(db.Integer, db.ForeignKey("Doctors.doctor_id"), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey("Patients.patient_id"), nullable=False)
    appointment_date = db.Column(db.Date, nullable=False)
    appointment_time = db.Column(db.Time, nullable=False)
    description = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(50), nullable=False, default="Scheduled")
    token_number = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    doctor = db.relationship("Doctor", backref="appointments")
    patient = db.relationship("Patient", backref="appointments")

    def to_dict(self):
        return {
            "appointment_id": self.appointment_id,
            "doctor_id": self.doctor_id,
            "patient_id": self.patient_id,
            "appointment_date": self.appointment_date.isoformat() if self.appointment_date else None,
            "appointment_time": self.appointment_time.strftime("%H:%M:%S") if self.appointment_time else None,
            "description": self.description,
            "status": self.status,
            "token_number": self.token_number,
            "doctor_name": f"{self.doctor.first_name} {self.doctor.last_name}" if self.doctor else None,
            "patient_name": f"{self.patient.first_name} {self.patient.last_name}" if self.patient else None,
        }


class MedicalRecord(db.Model):
    __tablename__ = "MedicalRecords"
    record_id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey("Patients.patient_id"), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey("Doctors.doctor_id"), nullable=False)
    visit_date = db.Column(db.Date, nullable=False)
    diagnosis = db.Column(db.String(255), nullable=True)
    prescribed_medication = db.Column(db.String(255), nullable=True)
    notes = db.Column(db.Text, nullable=True)

    patient = db.relationship("Patient", backref="medical_records")
    doctor = db.relationship("Doctor", backref="medical_records")

    def to_dict(self):
        return {
            "record_id": self.record_id,
            "patient_id": self.patient_id,
            "doctor_id": self.doctor_id,
            "visit_date": self.visit_date.isoformat() if self.visit_date else None,
            "diagnosis": self.diagnosis,
            "prescribed_medication": self.prescribed_medication,
            "notes": self.notes,
            "doctor_name": f"{self.doctor.first_name} {self.doctor.last_name}" if self.doctor else None,
            "patient_name": f"{self.patient.first_name} {self.patient.last_name}" if self.patient else None,
        }


class Billing(db.Model):
    __tablename__ = "Billing"
    bill_id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey("Patients.patient_id"), nullable=False)
    appointment_id = db.Column(db.Integer, db.ForeignKey("Appointments.appointment_id"), nullable=True)
    bill_date = db.Column(db.Date, nullable=False)
    amount_due = db.Column(db.Numeric(10, 2), nullable=False)
    due_date = db.Column(db.Date, nullable=False)
    scheme_discount = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    net_amount_payable = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    payment_status = db.Column(db.String(50), nullable=False, default="Pending")
    notes = db.Column(db.Text, nullable=True)

    patient = db.relationship("Patient", backref="bills")
    appointment = db.relationship("Appointment", backref="billing", uselist=False)

    def to_dict(self):
        return {
            "bill_id": self.bill_id,
            "patient_id": self.patient_id,
            "appointment_id": self.appointment_id,
            "bill_date": self.bill_date.isoformat() if self.bill_date else None,
            "amount_due": float(self.amount_due or 0),
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "scheme_discount": float(self.scheme_discount or 0),
            "net_amount_payable": float(self.net_amount_payable or 0),
            "payment_status": self.payment_status,
            "notes": self.notes,
            "patient_name": f"{self.patient.first_name} {self.patient.last_name}" if self.patient else None,
        }


class MedicineStock(db.Model):
    __tablename__ = "MedicineStock"
    medicine_id = db.Column(db.Integer, primary_key=True)
    generic_name = db.Column(db.String(150), nullable=False)
    brand_name = db.Column(db.String(150), nullable=True)
    available_quantity = db.Column(db.Integer, nullable=False, default=0)
    unit_price = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    stock_status = db.Column(db.String(50), nullable=False, default="Available")
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "medicine_id": self.medicine_id,
            "generic_name": self.generic_name,
            "brand_name": self.brand_name,
            "available_quantity": self.available_quantity,
            "unit_price": float(self.unit_price or 0),
            "stock_status": self.stock_status,
            "last_updated": self.last_updated.isoformat() if self.last_updated else None,
        }


def json_error(message, status=400):
    return jsonify({"error": message}), status


def json_success(data=None, status=200):
    return jsonify(data if data is not None else {}), status


def delete_entity(model, entity_id):
    """Generic delete function for any model."""
    entity = model.query.get(entity_id)
    if entity is None:
        return json_error(f"{model.__name__} not found.", 404)
    try:
        db.session.delete(entity)
        db.session.commit()
        return json_success({"message": f"{model.__name__} deleted successfully."})
    except Exception as exc:
        db.session.rollback()
        return json_error(f"Unable to delete {model.__name__}: {exc}", 500)


def parse_date(value):
    return datetime.fromisoformat(value).date() if value else None


def parse_time(value):
    return datetime.fromisoformat(value).time() if value else None


def ensure_database_schema():
    inspector = inspect(db.engine)

    def safe_alter(conn, statement):
        try:
            conn.execute(text(statement))
        except OperationalError as error:
            message = str(error).lower()
            if "duplicate column name" in message or "duplicate column" in message:
                return
            raise

    with db.engine.begin() as conn:
        if inspector.has_table("Doctors"):
            existing = {column["name"] for column in inspector.get_columns("Doctors")}
            if "department" not in existing:
                safe_alter(conn, "ALTER TABLE Doctors ADD COLUMN department VARCHAR(100)")
            if "consultation_fee" not in existing:
                safe_alter(conn, "ALTER TABLE Doctors ADD COLUMN consultation_fee DECIMAL(10, 2) NOT NULL DEFAULT 0")
            if "token_limit" not in existing:
                safe_alter(conn, "ALTER TABLE Doctors ADD COLUMN token_limit INT NOT NULL DEFAULT 100")

        if inspector.has_table("Patients"):
            existing = {column["name"] for column in inspector.get_columns("Patients")}
            if "income_group_card" not in existing:
                safe_alter(conn, "ALTER TABLE Patients ADD COLUMN income_group_card VARCHAR(50) NOT NULL DEFAULT 'General'")
            if "insurance_scheme" not in existing:
                safe_alter(conn, "ALTER TABLE Patients ADD COLUMN insurance_scheme VARCHAR(100) DEFAULT NULL")

        if inspector.has_table("Appointments"):
            existing = {column["name"] for column in inspector.get_columns("Appointments")}
            if "status" not in existing:
                safe_alter(conn, "ALTER TABLE Appointments ADD COLUMN status VARCHAR(50) NOT NULL DEFAULT 'Scheduled'")
            if "token_number" not in existing:
                safe_alter(conn, "ALTER TABLE Appointments ADD COLUMN token_number INT NOT NULL DEFAULT 0")

        if inspector.has_table("Billing"):
            existing = {column["name"] for column in inspector.get_columns("Billing")}
            if "appointment_id" not in existing:
                safe_alter(conn, "ALTER TABLE Billing ADD COLUMN appointment_id INT DEFAULT NULL")
            if "scheme_discount" not in existing:
                safe_alter(conn, "ALTER TABLE Billing ADD COLUMN scheme_discount DECIMAL(10, 2) NOT NULL DEFAULT 0")
            if "net_amount_payable" not in existing:
                safe_alter(conn, "ALTER TABLE Billing ADD COLUMN net_amount_payable DECIMAL(10, 2) NOT NULL DEFAULT 0")
            if "notes" not in existing:
                safe_alter(conn, "ALTER TABLE Billing ADD COLUMN notes TEXT DEFAULT NULL")


@app.errorhandler(Exception)
def handle_exception(error):
    code = getattr(error, 'code', 500)
    return jsonify({"error": str(error)}), code


def get_next_token(doctor_id, appointment_date):
    token_count = Appointment.query.filter_by(
        doctor_id=doctor_id,
        appointment_date=appointment_date,
    ).filter(Appointment.status != "Cancelled").count()
    return token_count + 1


def auto_generate_bill(appointment):
    if appointment.status != "Completed":
        return None
    if Billing.query.filter_by(appointment_id=appointment.appointment_id).first():
        return None

    doctor = appointment.doctor
    patient = appointment.patient
    amount_due = float(doctor.consultation_fee or 0)
    scheme_discount = 0.0
    payment_status = "Pending"

    if patient.income_group_card in ("BPL", "Ayushman Bharat"):
        scheme_discount = amount_due
        payment_status = "Government_Funded"

    net_amount = max(amount_due - scheme_discount, 0.0)
    bill = Billing(
        patient_id=patient.patient_id,
        appointment_id=appointment.appointment_id,
        bill_date=date.today(),
        amount_due=amount_due,
        due_date=date.today() + timedelta(days=7),
        scheme_discount=scheme_discount,
        net_amount_payable=net_amount,
        payment_status=payment_status,
        notes="Auto-generated after appointment completion",
    )
    db.session.add(bill)
    db.session.commit()
    return bill


@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.json or {}
    username = data.get("username")
    password = data.get("password")
    if not username or not password:
        return json_error("Username and password are required.")
    if User.query.filter_by(username=username).first():
        return json_error("Username already exists.", 409)

    user = User(
        username=username,
        email=data.get("email"),
        role=data.get("role", "staff"),
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    return json_success({"message": "User registered successfully."}, 201)


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json or {}
    username = data.get("username")
    password = data.get("password")
    if not username or not password:
        return json_error("Username and password are required.")

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return json_error("Invalid credentials.", 401)

    token = create_access_token(
        identity=str(user.user_id),
        additional_claims={"username": user.username, "role": user.role},
    )
    return json_success({"access_token": token})


@app.route("/api/auth/me", methods=["GET"])
@jwt_required()
def me():
    claims = get_jwt()
    return json_success(
        {
            "user_id": int(get_jwt_identity()),
            "username": claims.get("username"),
            "role": claims.get("role"),
        }
    )


@app.route("/api/summary", methods=["GET"])
@jwt_required()
def summary():
    today = date.today()
    return json_success(
        {
            "doctor_count": Doctor.query.count(),
            "patient_count": Patient.query.count(),
            "appointment_count": Appointment.query.filter_by(appointment_date=today).count(),
            "billing_count": Billing.query.filter_by(bill_date=today).count(),
            "medicine_count": MedicineStock.query.count(),
            "overflow_alerts": Appointment.query.filter(Appointment.status == "Scheduled").count(),
        }
    )


@app.route("/api/doctors", methods=["GET"])
@jwt_required()
def get_doctors():
    return json_success([item.to_dict() for item in Doctor.query.all()])


@app.route("/api/doctors", methods=["POST"])
@jwt_required()
def add_doctor():
    try:
        data = request.json or {}
        if not data.get("first_name") or not data.get("last_name"):
            return json_error("First name and last name are required.")

        doctor = Doctor(
            first_name=data.get("first_name"),
            last_name=data.get("last_name"),
            specialty=data.get("specialty"),
            department=data.get("department"),
            contact_info=data.get("contact_info"),
            availability=data.get("availability"),
            consultation_fee=data.get("consultation_fee", 0),
            token_limit=data.get("token_limit", 100),
        )
        db.session.add(doctor)
        db.session.commit()
        return json_success(doctor.to_dict(), 201)
    except Exception as exc:
        db.session.rollback()
        return json_error(f"Unable to create doctor: {exc}", 500)


@app.route("/api/doctors/<int:doctor_id>", methods=["DELETE"])
@jwt_required()
def remove_doctor(doctor_id):
    return delete_entity(Doctor, doctor_id)


@app.route("/api/patients", methods=["GET"])
@jwt_required()
def get_patients():
    return json_success([item.to_dict() for item in Patient.query.all()])


@app.route("/api/patients", methods=["POST"])
@jwt_required()
def add_patient():
    data = request.json or {}
    if not data.get("first_name") or not data.get("last_name"):
        return json_error("First name and last name are required.")

    dob = parse_date(data.get("dob"))
    patient = Patient(
        first_name=data.get("first_name"),
        last_name=data.get("last_name"),
        dob=dob,
        gender=data.get("gender"),
        contact_info=data.get("contact_info"),
        income_group_card=data.get("income_group_card", "General"),
        insurance_scheme=data.get("insurance_scheme"),
    )
    db.session.add(patient)
    db.session.commit()
    return json_success(patient.to_dict(), 201)


@app.route("/api/patients/<int:patient_id>", methods=["DELETE"])
@jwt_required()
def remove_patient(patient_id):
    return delete_entity(Patient, patient_id)


@app.route("/api/doctor-availability", methods=["GET"])
@jwt_required()
def doctor_availability():
    doctor_id = request.args.get("doctor_id", type=int)
    target_date = parse_date(request.args.get("date"))
    if not doctor_id or not target_date:
        return json_error("doctor_id and date are required."), 400

    doctor = Doctor.query.get(doctor_id)
    if doctor is None:
        return json_error("Doctor not found."), 404

    active_tokens = Appointment.query.filter_by(doctor_id=doctor_id, appointment_date=target_date).filter(Appointment.status != "Cancelled").count()
    return json_success(
        {
            "doctor_id": doctor_id,
            "date": target_date.isoformat(),
            "active_tokens": active_tokens,
            "token_limit": doctor.token_limit,
            "overflow": active_tokens >= doctor.token_limit,
        }
    )


@app.route("/api/appointments", methods=["GET"])
@jwt_required()
def get_appointments():
    return json_success([item.to_dict() for item in Appointment.query.order_by(Appointment.appointment_date.desc()).all()])


@app.route("/api/appointments", methods=["POST"])
@jwt_required()
def add_appointment():
    data = request.json or {}
    if not data.get("doctor_id") or not data.get("patient_id") or not data.get("appointment_date") or not data.get("appointment_time"):
        return json_error("doctor_id, patient_id, appointment_date, and appointment_time are required.")

    appointment_date = parse_date(data.get("appointment_date"))
    appointment_time = parse_time(data.get("appointment_time"))
    token_number = get_next_token(data.get("doctor_id"), appointment_date)

    appointment = Appointment(
        doctor_id=data.get("doctor_id"),
        patient_id=data.get("patient_id"),
        appointment_date=appointment_date,
        appointment_time=appointment_time,
        description=data.get("description"),
        token_number=token_number,
        status="Scheduled",
    )
    db.session.add(appointment)
    db.session.commit()
    return json_success(appointment.to_dict(), 201)


@app.route("/api/appointments/<int:appointment_id>", methods=["PUT"])
@jwt_required()
def update_appointment(appointment_id):
    appointment = Appointment.query.get(appointment_id)
    if appointment is None:
        return json_error("Appointment not found."), 404

    data = request.json or {}
    if data.get("status"):
        appointment.status = data.get("status")
    if data.get("description") is not None:
        appointment.description = data.get("description")
    db.session.commit()

    if appointment.status == "Completed":
        auto_generate_bill(appointment)

    return json_success(appointment.to_dict())


@app.route("/api/appointments/<int:appointment_id>", methods=["DELETE"])
@jwt_required()
def remove_appointment(appointment_id):
    return delete_entity(Appointment, appointment_id)


@app.route("/api/medical-records", methods=["GET"])
@jwt_required()
def get_medical_records():
    return json_success([item.to_dict() for item in MedicalRecord.query.order_by(MedicalRecord.visit_date.desc()).all()])


@app.route("/api/medical-records", methods=["POST"])
@jwt_required()
def add_medical_record():
    data = request.json or {}
    if not data.get("patient_id") or not data.get("doctor_id") or not data.get("visit_date"):
        return json_error("patient_id, doctor_id, and visit_date are required.")

    record = MedicalRecord(
        patient_id=data.get("patient_id"),
        doctor_id=data.get("doctor_id"),
        visit_date=parse_date(data.get("visit_date")),
        diagnosis=data.get("diagnosis"),
        prescribed_medication=data.get("prescribed_medication"),
        notes=data.get("notes"),
    )
    db.session.add(record)
    db.session.commit()
    return json_success(record.to_dict(), 201)


@app.route("/api/medical-records/<int:record_id>", methods=["DELETE"])
@jwt_required()
def remove_medical_record(record_id):
    return delete_entity(MedicalRecord, record_id)


@app.route("/api/billing", methods=["GET"])
@jwt_required()
def get_billing():
    return json_success([item.to_dict() for item in Billing.query.order_by(Billing.bill_date.desc()).all()])


@app.route("/api/billing", methods=["POST"])
@jwt_required()
def add_billing():
    data = request.json or {}
    if not data.get("patient_id") or not data.get("bill_date") or not data.get("amount_due") or not data.get("due_date"):
        return json_error("patient_id, bill_date, amount_due, and due_date are required.")

    bill = Billing(
        patient_id=data.get("patient_id"),
        appointment_id=data.get("appointment_id"),
        bill_date=parse_date(data.get("bill_date")),
        amount_due=data.get("amount_due"),
        due_date=parse_date(data.get("due_date")),
        scheme_discount=data.get("scheme_discount", 0),
        net_amount_payable=data.get("net_amount_payable", data.get("amount_due", 0)),
        payment_status=data.get("payment_status", "Pending"),
        notes=data.get("notes"),
    )
    db.session.add(bill)
    db.session.commit()
    return json_success(bill.to_dict(), 201)


@app.route("/api/billing/<int:bill_id>", methods=["DELETE"])
@jwt_required()
def remove_billing(bill_id):
    return delete_entity(Billing, bill_id)


@app.route("/api/pharmacy", methods=["GET"])
@jwt_required()
def get_pharmacy():
    return json_success([item.to_dict() for item in MedicineStock.query.order_by(MedicineStock.generic_name).all()])


@app.route("/api/pharmacy", methods=["POST"])
@jwt_required()
def add_medicine():
    data = request.json or {}
    if not data.get("generic_name") or not data.get("available_quantity") or not data.get("unit_price"):
        return json_error("generic_name, available_quantity, and unit_price are required.")

    medicine = MedicineStock(
        generic_name=data.get("generic_name"),
        brand_name=data.get("brand_name"),
        available_quantity=data.get("available_quantity"),
        unit_price=data.get("unit_price"),
        stock_status=data.get("stock_status", "Available"),
    )
    db.session.add(medicine)
    db.session.commit()
    return json_success(medicine.to_dict(), 201)


@app.route("/api/pharmacy/<int:medicine_id>", methods=["PUT"])
@jwt_required()
def update_medicine(medicine_id):
    medicine = MedicineStock.query.get(medicine_id)
    if medicine is None:
        return json_error("Medicine not found."), 404

    data = request.json or {}
    if data.get("generic_name") is not None:
        medicine.generic_name = data.get("generic_name")
    if data.get("brand_name") is not None:
        medicine.brand_name = data.get("brand_name")
    if data.get("available_quantity") is not None:
        medicine.available_quantity = data.get("available_quantity")
    if data.get("unit_price") is not None:
        medicine.unit_price = data.get("unit_price")
    if data.get("stock_status") is not None:
        medicine.stock_status = data.get("stock_status")

    db.session.commit()
    return json_success(medicine.to_dict())


@app.route("/api/pharmacy/<int:medicine_id>", methods=["DELETE"])
@jwt_required()
def remove_medicine(medicine_id):
    return delete_entity(MedicineStock, medicine_id)


def initialize_demo_data():
    if Doctor.query.count() == 0:
        doctors = [
            Doctor(
                first_name="Amit",
                last_name="Kumar",
                specialty="General Medicine",
                department="General",
                contact_info="amit.kumar@hospital.local",
                availability="Mon-Fri 09:00-17:00",
                consultation_fee=250.0,
                token_limit=80,
            ),
            Doctor(
                first_name="Priya",
                last_name="Singh",
                specialty="Pediatrics",
                department="Child Care",
                contact_info="priya.singh@hospital.local",
                availability="Mon-Thu 10:00-16:00",
                consultation_fee=300.0,
                token_limit=60,
            ),
            Doctor(
                first_name="Rohan",
                last_name="Verma",
                specialty="Cardiology",
                department="Heart Care",
                contact_info="rohan.verma@hospital.local",
                availability="Tue-Sat 09:30-18:00",
                consultation_fee=400.0,
                token_limit=50,
            ),
        ]
        db.session.bulk_save_objects(doctors)
        db.session.commit()

    if Patient.query.count() == 0:
        patients = [
            Patient(
                first_name="Neha",
                last_name="Sharma",
                dob=date(1990, 7, 14),
                gender="F",
                contact_info="neha.sharma@example.com",
                income_group_card="General",
                insurance_scheme="Ayushman Bharat",
            ),
            Patient(
                first_name="Vikram",
                last_name="Patel",
                dob=date(1984, 11, 2),
                gender="M",
                contact_info="vikram.patel@example.com",
                income_group_card="BPL",
                insurance_scheme="None",
            ),
        ]
        db.session.bulk_save_objects(patients)
        db.session.commit()


def initialize_admin():
    username = os.getenv("ADMIN_USERNAME", "admin")
    password = os.getenv("ADMIN_PASSWORD", "admin123")
    email = os.getenv("ADMIN_EMAIL", "admin@hospital.local")
    if not User.query.filter_by(username=username).first():
        user = User(username=username, email=email, role="admin")
        user.set_password(password)
        db.session.add(user)
        db.session.commit()


if __name__ == "__main__":
    with app.app_context():
        try:
            db.create_all()
            ensure_database_schema()
            initialize_admin()
            initialize_demo_data()
        except OperationalError as error:
            print("\nDatabase connection failed.")
            print("Please check your .env credentials and make sure your database is reachable.")
            print(f"SQLALCHEMY_DATABASE_URI={app.config['SQLALCHEMY_DATABASE_URI']}")
            print(f"Error: {error}\n")
            raise
    app.run(host="0.0.0.0", port=5000, debug=True)
