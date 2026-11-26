-- Practical 1.25: List course names and faculty names for courses having more than 3 credits.
-- Approach: Join courses -> course_faculty -> faculty, filter on credits.

SELECT c.course_name, f.name AS faculty_name
FROM courses c
JOIN course_faculty cf ON c.course_id = cf.course_id
JOIN faculty f ON cf.faculty_id = f.faculty_id
WHERE c.credits > 3;
