-- Practical 1.18: Show enrollments where grade is not yet assigned.
-- Approach: IS NULL on grade.

SELECT * FROM enrollments
WHERE grade IS NULL;
