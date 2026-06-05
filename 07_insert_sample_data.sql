-- Inserting data into the Doctors table
INSERT INTO Doctors (first_name, last_name, specialty, contact_info, availability, consultation_fee, token_limit) 
VALUES ('John', 'Doe', 'Cardiologist', 'johndoe@example.com', 'Monday, Wednesday, Friday', 250.00, 40);

INSERT INTO Doctors (first_name, last_name, specialty, contact_info, availability, consultation_fee, token_limit) 
VALUES ('Jane', 'Smith', 'Neurologist', 'janesmith@example.com', 'Tuesday, Thursday, Saturday', 320.00, 35);

INSERT INTO Doctors (first_name, last_name, specialty, contact_info, availability, consultation_fee, token_limit) 
VALUES ('Alex', 'Brown', 'Orthopedic', 'alexbrown@example.com', 'Monday, Thursday, Saturday', 280.00, 30);

INSERT INTO Doctors (first_name, last_name, specialty, contact_info, availability, consultation_fee, token_limit) 
VALUES ('Priya', 'Singh', 'Pediatrics', 'priyasingh@example.com', 'Monday to Friday', 180.00, 45);

INSERT INTO Doctors (first_name, last_name, specialty, contact_info, availability, consultation_fee, token_limit) 
VALUES ('Rohan', 'Patel', 'General Surgery', 'rohanpatel@example.com', 'Tuesday, Thursday, Sunday', 400.00, 25);

-- Inserting data into the Patients table
INSERT INTO Patients (first_name, last_name, dob, gender, contact_info, income_group_card, insurance_scheme) 
VALUES ('Alice', 'Johnson', '1980-10-25', 'F', 'alicejohnson@example.com', 'General', 'None');

INSERT INTO Patients (first_name, last_name, dob, gender, contact_info, income_group_card, insurance_scheme) 
VALUES ('Bob', 'Jackson', '1985-07-19', 'M', 'bobjackson@example.com', 'Ayushman Bharat', 'Ayushman Bharat');

INSERT INTO Patients (first_name, last_name, dob, gender, contact_info, income_group_card, insurance_scheme) 
VALUES ('Charlie', 'Davis', '1990-06-15', 'M', 'charliedavis@example.com', 'BPL', 'Ayushman Bharat');

INSERT INTO Patients (first_name, last_name, dob, gender, contact_info, income_group_card, insurance_scheme) 
VALUES ('Nisha', 'Kumar', '1995-03-05', 'F', 'nishakumar@example.com', 'General', 'HealthPlus');

INSERT INTO Patients (first_name, last_name, dob, gender, contact_info, income_group_card, insurance_scheme) 
VALUES ('Manish', 'Verma', '1972-12-22', 'M', 'manishverma@example.com', 'General', 'MediCover');

INSERT INTO Patients (first_name, last_name, dob, gender, contact_info, income_group_card, insurance_scheme) 
VALUES ('Sonal', 'Patil', '2003-09-30', 'F', 'sonalpatil@example.com', 'General', 'None');

-- Inserting data into the Appointments table
INSERT INTO Appointments (doctor_id, patient_id, appointment_date, appointment_time, description, status, token_number) 
VALUES (1, 1, '2024-05-16', '09:30:00', 'Cardiac wellness screening', 'Completed', 1);

INSERT INTO Appointments (doctor_id, patient_id, appointment_date, appointment_time, description, status, token_number) 
VALUES (2, 2, '2024-05-16', '11:00:00', 'Neurology follow-up', 'Completed', 1);

INSERT INTO Appointments (doctor_id, patient_id, appointment_date, appointment_time, description, status, token_number) 
VALUES (3, 3, '2024-05-17', '10:15:00', 'Post-injury orthopedic consult', 'Scheduled', 1);

INSERT INTO Appointments (doctor_id, patient_id, appointment_date, appointment_time, description, status, token_number) 
VALUES (4, 4, '2024-05-17', '13:00:00', 'Child vaccination review', 'Scheduled', 1);

INSERT INTO Appointments (doctor_id, patient_id, appointment_date, appointment_time, description, status, token_number) 
VALUES (5, 5, '2024-05-18', 'Pre-surgery assessment', 'Scheduled', 1);

INSERT INTO Appointments (doctor_id, patient_id, appointment_date, appointment_time, description, status, token_number) 
VALUES (1, 6, '2024-05-18', 'Hypertension medication review', 'Scheduled', 2);

-- Inserting data into the MedicalRecords table
INSERT INTO MedicalRecords (patient_id, doctor_id, visit_date, diagnosis, prescribed_medication, notes) 
VALUES (1, 1, '2024-04-25', 'Mild hypertension', 'Amlodipine', 'Advise low-salt diet and monthly follow-up');

INSERT INTO MedicalRecords (patient_id, doctor_id, visit_date, diagnosis, prescribed_medication, notes) 
VALUES (2, 2, '2024-04-15', 'Chronic migraine', 'Sumatriptan', 'Keep a headache diary and schedule MRI if needed');

INSERT INTO MedicalRecords (patient_id, doctor_id, visit_date, diagnosis, prescribed_medication, notes) 
VALUES (3, 3, '2024-04-20', 'Sprained ankle', 'NSAIDs', 'Recommend physiotherapy and gradual weight bearing');

INSERT INTO MedicalRecords (patient_id, doctor_id, visit_date, diagnosis, prescribed_medication, notes) 
VALUES (4, 4, '2024-04-28', 'Routine childhood check-up', 'Vitamin D', 'Continue immunizations as scheduled');

INSERT INTO MedicalRecords (patient_id, doctor_id, visit_date, diagnosis, prescribed_medication, notes) 
VALUES (5, 5, '2024-04-30', 'Pre-operative evaluation', 'None', 'All lab tests normal; proceed with surgery planning');

INSERT INTO MedicalRecords (patient_id, doctor_id, visit_date, diagnosis, prescribed_medication, notes) 
VALUES (6, 1, '2024-04-22', 'Stage 1 hypertension', 'Losartan', 'Review during next appointment for blood pressure control');

-- Inserting data into the Billing table
INSERT INTO Billing (patient_id, appointment_id, bill_date, amount_due, due_date, scheme_discount, net_amount_payable, payment_status, notes) 
VALUES (1, 1, '2024-05-16', 250.00, '2024-05-23', 0.00, 250.00, 'Paid', 'Consultation completed and paid.');

INSERT INTO Billing (patient_id, appointment_id, bill_date, amount_due, due_date, scheme_discount, net_amount_payable, payment_status, notes) 
VALUES (2, 2, '2024-05-16', 320.00, '2024-05-23', 320.00, 0.00, 'Government_Funded', 'Ayushman Bharat scheme applied.');

INSERT INTO Billing (patient_id, appointment_id, bill_date, amount_due, due_date, scheme_discount, net_amount_payable, payment_status, notes) 
VALUES (3, 3, '2024-05-17', 280.00, '2024-05-24', 0.00, 280.00, 'Pending', 'Orthopedic consult awaiting completion.');

INSERT INTO Billing (patient_id, appointment_id, bill_date, amount_due, due_date, scheme_discount, net_amount_payable, payment_status, notes) 
VALUES (4, 4, '2024-05-17', 180.00, '2024-05-24', 0.00, 180.00, 'Pending', 'Pediatrics consultation.');

INSERT INTO Billing (patient_id, appointment_id, bill_date, amount_due, due_date, scheme_discount, net_amount_payable, payment_status, notes) 
VALUES (5, 5, '2024-05-18', 400.00, '2024-05-25', 0.00, 400.00, 'Pending', 'Pre-surgery evaluation bill.');

INSERT INTO Billing (patient_id, appointment_id, bill_date, amount_due, due_date, scheme_discount, net_amount_payable, payment_status, notes) 
VALUES (6, 6, '2024-05-18', 250.00, '2024-05-25', 0.00, 250.00, 'Pending', 'Follow-up hypertension appointment.');


