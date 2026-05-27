CREATE TABLE turbines (
turbine_id INT PRIMARY KEY IDENTITY (1000,1),
turbine_name VARCHAR(100),
location VARCHAR(100),
status VARCHAR(50)
);
INSERT INTO turbines (turbine_name,location,status)
VALUES
('SUZLON-X1','PUNE','ACTIVE'),
('SUZLON-X2','SOLAPUR','MAINTENANCE');
SELECT *FROM turbines;
INSERT INTO turbines (turbine_name, location, status)
VALUES ('Suzlon-X3', 'Nashik', 'Active');