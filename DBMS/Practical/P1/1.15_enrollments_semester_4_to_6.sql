-- Practical 1.15: Display enrollments for semesters between 4 and 6.
-- Approach: BETWEEN on semester.

SELECT * FROM enrollments
WHERE semester BETWEEN 4 AND 6;
