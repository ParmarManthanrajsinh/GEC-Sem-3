-- Practical 1.4: Find faculty members who belong to department ID 1 or 2.
-- Approach: WHERE with IN on department_id.

SELECT * FROM faculty
WHERE department_id IN (1, 2);
