-- Practical 5.9: Find faculty who are not assigned to any course.
-- Approach: NOT IN against the faculty_id list of course_faculty.

SELECT name
FROM faculty
WHERE faculty_id NOT IN (SELECT faculty_id FROM course_faculty);
