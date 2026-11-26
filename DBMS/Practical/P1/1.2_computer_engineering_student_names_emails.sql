-- Practical 1.2: Show the names and emails of students from the 'Computer Engineering' department.
-- Approach: Join students to departments and filter by department name.

SELECT s.name, s.email
FROM students s
JOIN departments d ON s.department_id = d.department_id
WHERE d.department_name = 'Computer Engineering';
