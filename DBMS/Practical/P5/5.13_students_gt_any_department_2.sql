-- Practical 5.13: Show the students whose ID is greater than any student ID in department 2.
-- Approach: ANY = greater than the minimum ID of department 2.

SELECT student_id, name
FROM students
WHERE student_id > ANY (SELECT student_id FROM students WHERE department_id = 2);
