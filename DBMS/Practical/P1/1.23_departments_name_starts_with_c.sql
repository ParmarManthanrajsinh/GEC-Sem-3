-- Practical 1.23: Show departments whose name starts with 'C'.
-- Approach: LIKE 'C%'.

SELECT * FROM departments
WHERE department_name LIKE 'C%';
