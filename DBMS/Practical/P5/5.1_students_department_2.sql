-- Practical 5.1: Find the names of students who belong to the department with ID 2.
-- Approach: inner query fetches department_id 2, outer query filters students.

SELECT name
FROM students
WHERE department_id IN (SELECT department_id FROM departments WHERE department_id = 2);
