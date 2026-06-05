CREATE TABLE Doctors (
    doctor_id INT AUTO_INCREMENT,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    specialty VARCHAR(100),
    department VARCHAR(100),
    contact_info VARCHAR(100),
    availability VARCHAR(50),
    consultation_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
    token_limit INT NOT NULL DEFAULT 100,
    PRIMARY KEY (doctor_id)
);

