-- Practical 5.14: Show the students whose ID is greater than all student IDs in department 1.
-- Approach: ALL = greater than the maximum ID of department 1.

SELECT student_id, name
FROM students
WHERE student_id > ALL (SELECT student_id FROM students WHERE department_id = 1);
