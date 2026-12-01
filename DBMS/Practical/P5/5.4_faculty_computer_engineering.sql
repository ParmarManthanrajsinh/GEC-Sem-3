-- Practical 5.4: Display the names of faculty who are from the department named "Computer Engineering".
-- Approach: inner query resolves the department name to its ID.

SELECT name
FROM faculty
WHERE department_id IN
      (SELECT department_id FROM departments WHERE department_name = 'Computer Engineering');
