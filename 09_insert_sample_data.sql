USE hospitalDB;

INSERT INTO Users (username, email, password_hash, role)
VALUES
    ('admin', 'admin@hospital.local', 'scrypt:32768:8:1$qPj4dVSQ2hfdgUKb$285055c92143e031275eb6275c25ed4aac59c4106c611c69cabc61d4e64ac68d891dac23948a7989a05beabe57560119559d9005b6b1b507908445de5522b1ad', 'admin'),
    ('staff01', 'staff01@hospital.local', 'scrypt:32768:8:1$qPj4dVSQ2hfdgUKb$285055c92143e031275eb6275c25ed4aac59c4106c611c69cabc61d4e64ac68d891dac23948a7989a05beabe57560119559d9005b6b1b507908445de5522b1ad', 'staff');

INSERT INTO MedicineStock (generic_name, brand_name, available_quantity, unit_price, stock_status)
VALUES
    ('Paracetamol', 'Generic Paracetamol', 250, 0.15, 'Available'),
    ('Amoxicillin', 'Generic Amoxicillin', 120, 0.22, 'Available'),
    ('Ibuprofen', 'Generic Ibuprofen', 180, 0.18, 'Low stock'),
    ('Metformin', 'Generic Metformin', 90, 0.30, 'Available'),
    ('Aspirin', 'Generic Aspirin', 60, 0.12, 'Low stock'),
    ('Cefixime', 'Generic Cefixime', 80, 0.65, 'Available'),
    ('Vitamin D3', 'Generic Vitamin D3', 110, 0.20, 'Available');
