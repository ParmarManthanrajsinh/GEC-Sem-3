-- Practical 1.14: List all courses that have credits between 3 and 4.
-- Approach: BETWEEN on credits.

SELECT * FROM courses
WHERE credits BETWEEN 3 AND 4;
