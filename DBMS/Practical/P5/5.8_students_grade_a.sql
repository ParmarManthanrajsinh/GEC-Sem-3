-- Practical 5.8: List the names of students who have received a grade "A".
-- Approach: student IDs having an 'A' grade in enrollments.

SELECT name
FROM students
WHERE student_id IN (SELECT student_id FROM enrollments WHERE grade = 'A');
