-- Practical 1.10: List students from department IDs 1, 2, or 3.
-- Approach: IN operator on department_id.

SELECT * FROM students
WHERE department_id IN (1, 2, 3);
