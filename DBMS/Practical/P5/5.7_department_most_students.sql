-- Practical 5.7: Show the name of the department with the highest number of students.
-- Approach: group students per department, keep the group whose count equals the maximum count.

SELECT d.department_name
FROM departments d
JOIN students s ON s.department_id = d.department_id
GROUP BY d.department_id, d.department_name
HAVING COUNT(*) = (
    SELECT MAX(total)
    FROM (SELECT COUNT(*) AS total FROM students GROUP BY department_id) AS counts
);
