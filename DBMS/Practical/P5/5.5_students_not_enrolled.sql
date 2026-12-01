-- Practical 5.5: Show the names of students who are not enrolled in any course.
-- Approach: NOT IN on the enrollment student_id list.

SELECT name
FROM students
WHERE student_id NOT IN (SELECT student_id FROM enrollments);
