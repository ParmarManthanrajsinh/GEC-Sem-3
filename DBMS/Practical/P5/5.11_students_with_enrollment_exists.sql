-- Practical 5.11: Display all students who have at least one enrollment.
-- Approach: correlated EXISTS checks enrollments for each student.

SELECT *
FROM students s
WHERE EXISTS (SELECT 1 FROM enrollments e WHERE e.student_id = s.student_id);
