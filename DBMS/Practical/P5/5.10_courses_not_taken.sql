-- Practical 5.10: List courses which have not been taken by any student.
-- Approach: NOT IN against the enrolled course_id list.

SELECT course_name
FROM courses
WHERE course_id NOT IN (SELECT course_id FROM enrollments);
