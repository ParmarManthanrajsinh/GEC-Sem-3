-- Practical 5.15: Display courses that have fewer credits than any course offered in semester 6.
-- Approach: ANY compares against every semester-6 course credit; must beat the smallest.

SELECT course_name, credits
FROM courses
WHERE credits < ANY (
    SELECT c.credits
    FROM courses c
    JOIN course_faculty cf ON cf.course_id = c.course_id
    WHERE cf.semester = 6
);
