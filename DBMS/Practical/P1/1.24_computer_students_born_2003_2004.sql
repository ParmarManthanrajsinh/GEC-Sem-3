-- Practical 1.24: Display students in Computer Engineering born between 2003 and 2004.
-- Approach: Combine a join filter with BETWEEN using AND.

SELECT s.*
FROM students s
JOIN departments d ON s.department_id = d.department_id
WHERE d.department_name = 'Computer Engineering'
  AND s.dob BETWEEN '2003-01-01' AND '2004-12-31';
