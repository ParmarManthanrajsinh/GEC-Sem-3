-- Practical 1.11: Show course names for course IDs 201, 204, 207.
-- Approach: IN operator on course_id.

SELECT course_name FROM courses
WHERE course_id IN (201, 204, 207);
