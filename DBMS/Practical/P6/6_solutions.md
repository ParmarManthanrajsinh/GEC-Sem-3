# Practical 6 — Solutions

**Study & Implementation of PL/SQL using Cursor** — Oracle PL/SQL blocks.
The `departments`, `students`, `courses` and `faculty` tables already exist from Practical 3 and 4.
Run `SET SERVEROUTPUT ON;` once before executing any block.

---

## Create Cursor

### Q1. Create a PL/SQL block that uses a cursor to list all students from a specific department (e.g., 'Computer Engineering').

```sql
SET SERVEROUTPUT ON;

DECLARE
    CURSOR c_students IS
        SELECT s.student_id, s.name, s.email, d.department_name
        FROM students s
        JOIN departments d ON d.department_id = s.department_id
        WHERE d.department_name = 'Computer Engineering';

    v_student c_students%ROWTYPE;
BEGIN
    OPEN c_students;
    LOOP
        FETCH c_students INTO v_student;
        EXIT WHEN c_students%NOTFOUND;

        DBMS_OUTPUT.PUT_LINE(v_student.student_id || ' - ' || v_student.name
                             || ' - ' || v_student.email
                             || ' (' || v_student.department_name || ')');
    END LOOP;
    CLOSE c_students;
END;
/
```

The cursor's `SELECT` joins `students` to `departments` and filters on the department name, so the loop prints only students of Computer Engineering.

### Q2. To use an explicit cursor to fetch and display faculty Names.

```sql
SET SERVEROUTPUT ON;

DECLARE
    CURSOR c_faculty IS
        SELECT faculty_id, name, email
        FROM faculty;

    v_faculty c_faculty%ROWTYPE;
BEGIN
    OPEN c_faculty;
    LOOP
        FETCH c_faculty INTO v_faculty;
        EXIT WHEN c_faculty%NOTFOUND;

        DBMS_OUTPUT.PUT_LINE(v_faculty.faculty_id || ' - ' || v_faculty.name
                             || ' - ' || v_faculty.email);
    END LOOP;
    CLOSE c_faculty;
END;
/
```

The explicit cursor holds the whole `faculty` result set; each `FETCH` loads one row into the `%ROWTYPE` record and `%NOTFOUND` closes the loop after the last row.
