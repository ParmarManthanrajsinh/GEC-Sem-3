-- Practical 1.5: Display all students who were born after the year 2003.
-- Approach: Compare dob with the last day of 2003.

SELECT * FROM students
WHERE dob > '2003-12-31';
