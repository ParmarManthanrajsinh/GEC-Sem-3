-- Practical 5.6: Display course names that have been assigned to any faculty.
-- Approach: course IDs present in course_faculty.

SELECT course_name
FROM courses
WHERE course_id IN (SELECT course_id FROM course_faculty);
