-- Practical 1.17: List all faculty who have email addresses filled.
-- Approach: IS NOT NULL on email.

SELECT * FROM faculty
WHERE email IS NOT NULL;
