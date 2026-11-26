-- Practical 1.13: Find students born between 2003 and 2004.
-- Approach: BETWEEN on dob with full-year bounds.

SELECT * FROM students
WHERE dob BETWEEN '2003-01-01' AND '2004-12-31';
