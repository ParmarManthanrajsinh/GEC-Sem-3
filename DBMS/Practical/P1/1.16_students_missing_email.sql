-- Practical 1.16: Find any students with missing email addresses.
-- Approach: IS NULL on email.

SELECT * FROM students
WHERE email IS NULL;
