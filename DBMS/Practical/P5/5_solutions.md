# Practical 5 — Solutions

All queries use the shared `dbms_lab` schema from `../schema.sql` (MySQL).

---

## Sub Queries

### Q1. Find the names of students who belong to the department with ID 2.

```sql
SELECT name
FROM students
WHERE department_id IN (SELECT department_id FROM departments WHERE department_id = 2);
```

The inner query supplies the department ID and the outer query filters students on it.

### Q2. Find the names of courses with more credits than the average course credits.

```sql
SELECT course_name, credits
FROM courses
WHERE credits > (SELECT AVG(credits) FROM courses);
```

The scalar subquery computes the average credit value once, then each course is compared against it.

### Q3. List the names of students who are enrolled in course ID 101.

```sql
SELECT name
FROM students
WHERE student_id IN (SELECT student_id FROM enrollments WHERE course_id = 201);
```

The subquery returns every student ID registered for the course; course IDs in the shared schema start at 201, so 101 is course 201.

### Q4. Display the names of faculty who are from the department named "Computer Engineering".

```sql
SELECT name
FROM faculty
WHERE department_id IN
      (SELECT department_id FROM departments WHERE department_name = 'Computer Engineering');
```

The department name is resolved to its ID by the subquery, which then filters faculty.

### Q5. Show the names of students who are not enrolled in any course.

```sql
SELECT name
FROM students
WHERE student_id NOT IN (SELECT student_id FROM enrollments);
```

`NOT IN` keeps only the students absent from the enrollment list.

### Q6. Display course names that have been assigned to any faculty.

```sql
SELECT course_name
FROM courses
WHERE course_id IN (SELECT course_id FROM course_faculty);
```

The inner query lists all assigned course IDs; the outer query prints their names.

### Q7. Show the name of the department with the highest number of students.

```sql
SELECT d.department_name
FROM departments d
JOIN students s ON s.department_id = d.department_id
GROUP BY d.department_id, d.department_name
HAVING COUNT(*) = (
    SELECT MAX(total)
    FROM (SELECT COUNT(*) AS total FROM students GROUP BY department_id) AS counts
);
```

Students are counted per department, and only the group matching the maximum count is retained.

### Q8. List the names of students who have received a grade "A".

```sql
SELECT name
FROM students
WHERE student_id IN (SELECT student_id FROM enrollments WHERE grade = 'A');
```

The subquery collects IDs with an A grade; the outer query prints their names.

### Q9. Find faculty who are not assigned to any course.

```sql
SELECT name
FROM faculty
WHERE faculty_id NOT IN (SELECT faculty_id FROM course_faculty);
```

`NOT IN` removes every faculty member present in the assignment table.

### Q10. List courses which have not been taken by any student.

```sql
SELECT course_name
FROM courses
WHERE course_id NOT IN (SELECT course_id FROM enrollments);
```

The subquery returns enrolled course IDs, so the rest are the untaken courses.

---

## EXISTS Operator

### Q11. Display all students who have at least one enrollment.

```sql
SELECT *
FROM students s
WHERE EXISTS (SELECT 1 FROM enrollments e WHERE e.student_id = s.student_id);
```

The correlated subquery stops at the first match, so only students with an enrollment survive.

### Q12. Display all faculty members who are assigned to at least one course.

```sql
SELECT *
FROM faculty f
WHERE EXISTS (SELECT 1 FROM course_faculty cf WHERE cf.faculty_id = f.faculty_id);
```

`EXISTS` is true whenever the faculty ID appears in `course_faculty`.

---

## ANY / ALL Operators

### Q13. Show the students whose ID is greater than any student ID in department 2.

```sql
SELECT student_id, name
FROM students
WHERE student_id > ANY (SELECT student_id FROM students WHERE department_id = 2);
```

`> ANY` means greater than the minimum ID of department 2, i.e. at least one ID is smaller.

### Q14. Show the students whose ID is greater than all student IDs in department 1.

```sql
SELECT student_id, name
FROM students
WHERE student_id > ALL (SELECT student_id FROM students WHERE department_id = 1);
```

`> ALL` means greater than the maximum ID of department 1.

### Q15. Display courses that have fewer credits than any course offered in semester 6.

```sql
SELECT course_name, credits
FROM courses
WHERE credits < ANY (
    SELECT c.credits
    FROM courses c
    JOIN course_faculty cf ON cf.course_id = c.course_id
    WHERE cf.semester = 6
);
```

`< ANY` is satisfied by beating the largest semester-6 credit value, so 2- and 3-credit courses qualify.

### Q16. Display departments that have fewer students than all other departments.

```sql
SELECT d.department_name, COUNT(s.student_id) AS total_students
FROM departments d
JOIN students s ON s.department_id = d.department_id
GROUP BY d.department_id, d.department_name
HAVING COUNT(s.student_id) < ALL (
    SELECT COUNT(*)
    FROM students s2
    WHERE s2.department_id <> d.department_id
      AND s2.department_id IN (SELECT department_id FROM students)
    GROUP BY s2.department_id
);
```

`< ALL` keeps only the department whose count is smaller than every other department's count; empty departments are excluded so they do not tie at zero.
