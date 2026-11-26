-- Practical 1.21: List all faculty whose names contain 'a' anywhere.
-- Approach: LIKE '%a%'.

SELECT * FROM faculty
WHERE name LIKE '%a%';
