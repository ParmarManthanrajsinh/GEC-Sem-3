-- Practical 1.19: Find students whose names start with 'A'.
-- Approach: LIKE 'A%'.

SELECT * FROM students
WHERE name LIKE 'A%';
