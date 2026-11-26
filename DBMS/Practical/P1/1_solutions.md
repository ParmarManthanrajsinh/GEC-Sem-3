# Practical 1 — Solutions

All queries use the shared `dbms_lab` schema created by `1.0_create_tables_insert_data.sql` (MySQL).

---

## SELECT and WHERE Clauses

### Q1. Display all student details from the students table.

```sql
SELECT * FROM students;
```

`*` returns every column for every row.

### Q2. Show the names and emails of students from the 'Computer Engineering' department.

```sql
SELECT s.name, s.email
FROM students s
JOIN departments d ON s.department_id = d.department_id
WHERE d.department_name = 'Computer Engineering';
```

The department name lives in `departments`, so students are joined to it and filtered.

### Q3. List all courses that have more than 3 credits.

```sql
SELECT * FROM courses
WHERE credits > 3;
```

Keeps only courses with `credits` greater than 3 (excludes 3-credit courses).

### Q4. Find faculty members who belong to department ID 1 or 2.

```sql
SELECT * FROM faculty
WHERE department_id IN (1, 2);
```

`IN` matches either department ID.

### Q5. Display all students who were born after the year 2003.

```sql
SELECT * FROM students
WHERE dob > '2003-12-31';
```

Any date later than 31-Dec-2003 means a 2004-or-later birth.

---

## ORDER BY Clause

### Q6. List all students sorted by their name in ascending order.

```sql
SELECT * FROM students
ORDER BY name ASC;
```

`ASC` is the default sort direction.

### Q7. Show the top 5 most recent students based on date of birth.

```sql
SELECT * FROM students
ORDER BY dob DESC
LIMIT 5;
```

Newest birth dates come first with `DESC`, then `LIMIT 5` keeps the top five.

### Q8. List all courses ordered by credits in descending order.

```sql
SELECT * FROM courses
ORDER BY credits DESC;
```

Highest credits first.

### Q9. Display faculty details sorted alphabetically by name.

```sql
SELECT * FROM faculty
ORDER BY name ASC;
```

Alphabetical (A→Z) ordering of faculty names.

---

## IN Operator

### Q10. List students from department IDs 1, 2, or 3.

```sql
SELECT * FROM students
WHERE department_id IN (1, 2, 3);
```

`IN` is a shorthand for three `OR` conditions.

### Q11. Show course names for course IDs 201, 204, 207.

```sql
SELECT course_name FROM courses
WHERE course_id IN (201, 204, 207);
```

Filters the required three course IDs.

### Q12. Find faculty assigned to courses 201 or 203.

```sql
SELECT DISTINCT f.*
FROM faculty f
JOIN course_faculty cf ON f.faculty_id = cf.faculty_id
WHERE cf.course_id IN (201, 203);
```

Assignments are stored in `course_faculty`; `DISTINCT` avoids duplicate faculty rows.

---

## BETWEEN Operator

### Q13. Find students born between 2003 and 2004.

```sql
SELECT * FROM students
WHERE dob BETWEEN '2003-01-01' AND '2004-12-31';
```

`BETWEEN` on dates is inclusive of both bounds.

### Q14. List all courses that have credits between 3 and 4.

```sql
SELECT * FROM courses
WHERE credits BETWEEN 3 AND 4;
```

Includes both 3-credit and 4-credit courses.

### Q15. Display enrollments for semesters between 4 and 6.

```sql
SELECT * FROM enrollments
WHERE semester BETWEEN 4 AND 6;
```

Inclusive range of semesters 4, 5 and 6.

---

## IS NULL / IS NOT NULL Operators

### Q16. Find any students with missing email addresses.

```sql
SELECT * FROM students
WHERE email IS NULL;
```

`IS NULL` is the correct test; `email = NULL` never matches. Returns student 121.

### Q17. List all faculty who have email addresses filled.

```sql
SELECT * FROM faculty
WHERE email IS NOT NULL;
```

`IS NOT NULL` keeps only rows with a value in `email`.

### Q18. Show enrollments where grade is not yet assigned.

```sql
SELECT * FROM enrollments
WHERE grade IS NULL;
```

Returns pending grades; with the sample data all grades are filled, so 0 rows (set one grade to `NULL` with `UPDATE enrollments SET grade = NULL WHERE enrollment_id = 20;` to see a row).

---

## LIKE Operator

### Q19. Find students whose names start with 'A'.

```sql
SELECT * FROM students
WHERE name LIKE 'A%';
```

`A%` anchors the match at the start. No sample name starts with A, so 0 rows — the pattern is correct.

### Q20. Find students whose names end with 'i'.

```sql
SELECT * FROM students
WHERE name LIKE '%i';
```

`%i` anchors the match at the end (e.g. Dhruvi Joshi).

### Q21. List all faculty whose names contain 'a' anywhere.

```sql
SELECT * FROM faculty
WHERE name LIKE '%a%';
```

`%a%` matches the letter a in any position.

### Q22. Find courses that have the word 'Data' in the course name.

```sql
SELECT * FROM courses
WHERE course_name LIKE '%Data%';
```

Matches Database Systems and Data Structures.

### Q23. Show departments whose name starts with 'C'.

```sql
SELECT * FROM departments
WHERE department_name LIKE 'C%';
```

Returns Computer Engineering, Civil and Chemical.

---

## Combined Conditions

### Q24. Display students in Computer Engineering born between 2003 and 2004.

```sql
SELECT s.*
FROM students s
JOIN departments d ON s.department_id = d.department_id
WHERE d.department_name = 'Computer Engineering'
  AND s.dob BETWEEN '2003-01-01' AND '2004-12-31';
```

Two conditions joined with `AND`: department name and birth-date range.

### Q25. List course names and faculty names for courses having more than 3 credits.

```sql
SELECT c.course_name, f.name AS faculty_name
FROM courses c
JOIN course_faculty cf ON c.course_id = cf.course_id
JOIN faculty f ON cf.faculty_id = f.faculty_id
WHERE c.credits > 3;
```

Joins courses to their faculty through `course_faculty`, then filters on credits.
