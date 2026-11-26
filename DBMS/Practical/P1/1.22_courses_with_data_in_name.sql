-- Practical 1.22: Find courses that have the word 'Data' in the course name.
-- Approach: LIKE '%Data%'.

SELECT * FROM courses
WHERE course_name LIKE '%Data%';
