CREATE TABLE users (
    user_id INT PRIMARY KEY IDENTITY(1,1),
    username VARCHAR(100),
    password VARCHAR(255),
    role VARCHAR(50)
)
SELECT * FROM users;