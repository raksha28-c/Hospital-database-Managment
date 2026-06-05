# Hospital-Management-System-SQL

## Project Description
This project implements a basic Hospital Management System using SQL. The system is created using MySQL and demonstrates a variety of SQL skills including creating tables, inserting values, and defining relationships between tables.

## Database Schema
The database consists of the following tables:

1. **Doctors**: Stores details about each doctor including their ID, first name, last name, specialty, contact information, and availability.
2. **Patients**: Stores information about each patient including their ID, first name, last name, date of birth, gender, and contact information.
3. **Appointments**: Holds information about each appointment including the appointment ID, doctor ID, patient ID, date, time, and a brief description.
4. **Medical Records**: Contains medical records for each patient including the record ID, patient ID, doctor ID, visit date, diagnosis, prescribed medication, and any additional notes.
5. **Billing**: Maintains billing information including the bill ID, patient ID, bill date, amount due, due date, and payment status.

Each table is related to one another with foreign keys to create relationships between the data.

## Setup
To set up this project on your local machine:

1. Install MySQL or any SQL database you prefer.
2. Create a new database and use it.
3. Execute the SQL scripts to create the tables.
4. Insert the provided sample data into the tables.

## Code
SQL scripts for creating the tables and inserting sample data can be found in the repository.

## Use Cases
This system can be used to manage a hospital's operations including managing doctors, patients, appointments, medical records, and billing information. For example, you can run queries to find a patient's medical history, check a doctor's availability, or determine the payment status of a bill.

## Full Web App
This repository now includes a secure React frontend and Flask backend designed for government hospital operational workflows.

### What is included
- `app.py` — Flask backend with JWT authentication and APIs for doctors, patients, appointments, medical records, billing, and pharmacy stock.
- `frontend/` — React + Vite application with login/register, dashboard, and structured management pages.
- `08_advanced_schema.sql` — MySQL trigger and stored procedure logic for automatic billing and doctor availability checks.
- `09_insert_sample_data.sql` — Extended sample seed data including admin credentials and pharmacy stock.
- `.env.example` — Backend environment configuration template including `JWT_SECRET_KEY`.
- `requirements.txt` — Backend Python dependencies.
- `.gitignore` — Excluded node_modules, env, database files, and cache.

## Features
- Secure authentication with JWT for staff and admin users.
- Doctor management with department, consultation fee, and daily token limits.
- Patient registration with income-group subsidy tags and payment-scheme tracking.
- Appointment token issuance, status workflows, and crowd-control availability alerts.
- Auto-generated billing for completed appointments, with government-funded discount support.
- Centralized medical records and pharmacy inventory for generic medicine management.
- React dashboard with responsive layout, sidebar navigation, and structured entity pages.

## Advanced DBMS logic
- Trigger: automatically creates a bill when an appointment is marked `Completed`.
- Subsidy handling: patients tagged `BPL` or `Ayushman Bharat` receive 100% scheme discount and government-funded billing.
- Stored procedure: `GetDoctorAvailability(Doctor_ID, Date)` counts active tokens and supports walk-in re-routing.

## Setup Backend
1. Install Python 3.10+.
2. Install backend dependencies:
   ```bash
   python -m pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and update values.
   - Use `DB_TYPE=sqlite` for local work.
   - Use `DB_TYPE=mysql` for MySQL and provide credentials.
4. If using MySQL, run the SQL scripts in order:
   ```bash
   mysql -u root -p < 01_create_database.sql
   mysql -u root -p < 02_create_doctors_table.sql
   mysql -u root -p < 03_create_patients_table.sql
   mysql -u root -p < 04_create_appointments_table.sql
   mysql -u root -p < 05_create_medical_records_table.sql
   mysql -u root -p < 06_create_billing_table.sql
   mysql -u root -p < 08_advanced_schema.sql
   mysql -u root -p < 07_insert_sample_data.sql
   mysql -u root -p < 09_insert_sample_data.sql
   ```
5. Start the backend:
   ```bash
   python app.py
   ```

## Setup Frontend
1. Change directory to the frontend app:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend developer server:
   ```bash
   npm run dev
   ```
4. Open the local Vite URL shown in the terminal, typically `http://127.0.0.1:5173`.

## Run the application
- Backend: `http://127.0.0.1:5000`
- Frontend: React app on `http://127.0.0.1:5173`

## Notes
- Use the React frontend for the full structured UI.
- The backend supports both SQLite and MySQL through `.env` configuration.
- The trigger and stored procedure are implemented in MySQL script `08_advanced_schema.sql` and also enforced by backend appointment completion logic.
