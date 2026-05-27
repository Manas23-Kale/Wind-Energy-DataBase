CREATE TABLE logs (
    log_id INT PRIMARY KEY IDENTITY(1,1),
    username VARCHAR(100),
    action_performed VARCHAR(255),
    created_at DATETIME DEFAULT GETDATE()
);

SELECT * FROM logs;