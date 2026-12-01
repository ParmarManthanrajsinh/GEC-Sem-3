-- Practical 5.2: Find the names of courses with more credits than the average course credits.
-- Approach: scalar subquery returns AVG(credits) for comparison.

SELECT course_name, credits
FROM courses
WHERE credits > (SELECT AVG(credits) FROM courses);
