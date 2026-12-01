-- Practical 5.3: List the names of students who are enrolled in course ID 101.
-- Approach: course 101 maps to course_id 201 in the shared schema; use IN subquery.

SELECT name
FROM students
WHERE student_id IN (SELECT student_id FROM enrollments WHERE course_id = 201);
