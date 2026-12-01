-- Practical 5.12: Display all faculty members who are assigned to at least one course.
-- Approach: correlated EXISTS on course_faculty.

SELECT *
FROM faculty f
WHERE EXISTS (SELECT 1 FROM course_faculty cf WHERE cf.faculty_id = f.faculty_id);
