USE hospitalDB;

ALTER TABLE Doctors
    ADD COLUMN IF NOT EXISTS department VARCHAR(100) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS consultation_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS token_limit INT NOT NULL DEFAULT 100;

ALTER TABLE Patients
    ADD COLUMN IF NOT EXISTS income_group_card VARCHAR(50) NOT NULL DEFAULT 'General',
    ADD COLUMN IF NOT EXISTS insurance_scheme VARCHAR(100) DEFAULT NULL;

ALTER TABLE Appointments
    ADD COLUMN IF NOT EXISTS status VARCHAR(50) NOT NULL DEFAULT 'Scheduled',
    ADD COLUMN IF NOT EXISTS token_number INT NOT NULL DEFAULT 0;

ALTER TABLE Billing
    ADD COLUMN IF NOT EXISTS appointment_id INT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS scheme_discount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS net_amount_payable DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) NOT NULL DEFAULT 'Pending';

ALTER TABLE Billing
    ADD CONSTRAINT fk_billing_appointment FOREIGN KEY (appointment_id) REFERENCES Appointments(appointment_id);

CREATE TABLE IF NOT EXISTS MedicineStock (
    medicine_id INT AUTO_INCREMENT,
    generic_name VARCHAR(150) NOT NULL,
    brand_name VARCHAR(150) DEFAULT NULL,
    available_quantity INT NOT NULL DEFAULT 0,
    unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0,
    stock_status VARCHAR(50) NOT NULL DEFAULT 'Available',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (medicine_id)
);

CREATE TABLE IF NOT EXISTS Users (
    user_id INT AUTO_INCREMENT,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id)
);

DROP TRIGGER IF EXISTS appointment_completed_bill;
DELIMITER $$
CREATE TRIGGER appointment_completed_bill
AFTER UPDATE ON Appointments
FOR EACH ROW
BEGIN
    IF NEW.status = 'Completed' AND OLD.status <> 'Completed' THEN
        IF NOT EXISTS (SELECT 1 FROM Billing WHERE appointment_id = NEW.appointment_id) THEN
            SET @base_fee = (SELECT consultation_fee FROM Doctors WHERE doctor_id = NEW.doctor_id);
            SET @income_group = (SELECT income_group_card FROM Patients WHERE patient_id = NEW.patient_id);
            SET @discount = 0;
            SET @payment_status = 'Pending';
            IF @income_group IN ('BPL', 'Ayushman Bharat') THEN
                SET @discount = @base_fee;
                SET @payment_status = 'Government_Funded';
            END IF;
            INSERT INTO Billing (patient_id, appointment_id, bill_date, amount_due, due_date, scheme_discount, net_amount_payable, payment_status, notes)
            VALUES (NEW.patient_id, NEW.appointment_id, CURDATE(), @base_fee, DATE_ADD(CURDATE(), INTERVAL 7 DAY), @discount, @base_fee - @discount, @payment_status, 'Auto-generated after appointment completion');
        END IF;
    END IF;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS GetDoctorAvailability;
DELIMITER $$
CREATE PROCEDURE GetDoctorAvailability(IN Doctor_ID INT, IN target_date DATE)
BEGIN
    SELECT COUNT(*) AS active_tokens
    FROM Appointments
    WHERE doctor_id = Doctor_ID
      AND appointment_date = target_date
      AND status IN ('Scheduled', 'Completed');
END$$
DELIMITER ;
