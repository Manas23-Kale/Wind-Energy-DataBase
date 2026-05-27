CREATE TABLE maintenance_logs (

    maintenance_id INT PRIMARY KEY IDENTITY(1,1),

    turbine_id INT,

    engineer_name VARCHAR(100),

    issue_description VARCHAR(255),

    priority_level VARCHAR(50),

    maintenance_status VARCHAR(50),

    created_at DATETIME DEFAULT GETDATE()

);

SELECT * FROM maintenance_logs;
SELECT * FROM logs;