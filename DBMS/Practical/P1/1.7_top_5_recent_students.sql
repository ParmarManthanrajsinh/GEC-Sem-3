-- Practical 1.7: Show the top 5 most recent students based on date of birth.
-- Approach: ORDER BY dob DESC with LIMIT 5.

SELECT * FROM students
ORDER BY dob DESC
LIMIT 5;
