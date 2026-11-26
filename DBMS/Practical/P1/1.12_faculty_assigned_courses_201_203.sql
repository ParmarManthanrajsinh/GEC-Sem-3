-- Practical 1.12: Find faculty assigned to courses 201 or 203.
-- Approach: Join faculty to course_faculty, filter with IN.

SELECT DISTINCT f.*
FROM faculty f
JOIN course_faculty cf ON f.faculty_id = cf.faculty_id
WHERE cf.course_id IN (201, 203);
