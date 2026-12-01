-- Practical 5.16: Display departments that have fewer students than all other departments.
-- Approach: ALL compares each department's count against every other department's count.

SELECT d.department_name, COUNT(s.student_id) AS total_students
FROM departments d
JOIN students s ON s.department_id = d.department_id
GROUP BY d.department_id, d.department_name
HAVING COUNT(s.student_id) < ALL (
    SELECT COUNT(*)
    FROM students s2
    WHERE s2.department_id <> d.department_id
      AND s2.department_id IN (SELECT department_id FROM students)
    GROUP BY s2.department_id
);
