CREATE TABLE Billing (
    bill_id INT AUTO_INCREMENT,
    patient_id INT,
    appointment_id INT DEFAULT NULL,
    bill_date DATE,
    amount_due DECIMAL(10, 2),
    due_date DATE,
    scheme_discount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    net_amount_payable DECIMAL(10, 2) NOT NULL DEFAULT 0,
    payment_status VARCHAR(50),
    notes TEXT,
    PRIMARY KEY (bill_id),
    FOREIGN KEY (patient_id) REFERENCES Patients(patient_id),
    FOREIGN KEY (appointment_id) REFERENCES Appointments(appointment_id)
);

