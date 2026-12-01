# Practical 8 — Solutions

> `SET SERVEROUTPUT ON;` must be executed once in the session so that `DBMS_OUTPUT.PUT_LINE` lines are displayed.

## Q1. Create a procedure that takes student_id as input and print Details.

```sql
SET SERVEROUTPUT ON;

CREATE OR REPLACE PROCEDURE get_student_details (p_student_id IN NUMBER)
IS
   v_name     students.name%TYPE;
   v_dob      students.dob%TYPE;
   v_email    students.email%TYPE;
   v_dept     students.department_id%TYPE;
   v_deptname departments.department_name%TYPE;
BEGIN
   SELECT s.name, s.dob, s.email, s.department_id, d.department_name
     INTO v_name, v_dob, v_email, v_dept, v_deptname
     FROM students s
     JOIN departments d ON d.department_id = s.department_id
    WHERE s.student_id = p_student_id;

   DBMS_OUTPUT.PUT_LINE('Student ID   : ' || p_student_id);
   DBMS_OUTPUT.PUT_LINE('Name         : ' || v_name);
   DBMS_OUTPUT.PUT_LINE('Date of Birth: ' || TO_CHAR(v_dob, 'DD-MON-YYYY'));
   DBMS_OUTPUT.PUT_LINE('Email        : ' || v_email);
   DBMS_OUTPUT.PUT_LINE('Department   : ' || v_dept || ' - ' || v_deptname);
EXCEPTION
   WHEN NO_DATA_FOUND THEN
      DBMS_OUTPUT.PUT_LINE('No student found with ID ' || p_student_id);
END;
/

-- Call
BEGIN
   get_student_details(101);
END;
/
```

The procedure accepts the ID as an `IN` parameter, fetches that one row with `SELECT ... INTO` (joined to `departments` for the department name) and prints each column. `NO_DATA_FOUND` handles an ID that does not exist.

## Q2. Create a procedure to assign a faculty member to a course.

```sql
SET SERVEROUTPUT ON;

CREATE OR REPLACE PROCEDURE assign_faculty (
   p_course_id  IN course_faculty.course_id%TYPE,
   p_faculty_id IN course_faculty.faculty_id%TYPE,
   p_semester   IN course_faculty.semester%TYPE
)
IS
BEGIN
   INSERT INTO course_faculty (course_id, faculty_id, semester)
   VALUES (p_course_id, p_faculty_id, p_semester);

   DBMS_OUTPUT.PUT_LINE('Faculty ' || p_faculty_id ||
                        ' assigned to course ' || p_course_id ||
                        ' for semester ' || p_semester);
   COMMIT;
EXCEPTION
   WHEN DUP_VAL_ON_INDEX THEN
      DBMS_OUTPUT.PUT_LINE('Faculty ' || p_faculty_id ||
                           ' is already assigned to course ' || p_course_id);
   WHEN OTHERS THEN
      DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END;
/

-- Call
BEGIN
   assign_faculty(201, 301, 3);
END;
/

SELECT * FROM course_faculty WHERE course_id = 201;
```

The procedure inserts the `(course_id, faculty_id, semester)` row into the junction table and commits, so the assignment is stored. The composite primary key on `course_faculty` means a repeated pair raises `DUP_VAL_ON_INDEX`, which is trapped with a message instead of an error.

## Q3. Write PLSQL Function to calculate and return student's age from date of birth.

```sql
SET SERVEROUTPUT ON;

CREATE OR REPLACE FUNCTION get_student_age (p_dob IN DATE)
RETURN NUMBER
IS
   v_age NUMBER;
BEGIN
   v_age := TRUNC(MONTHS_BETWEEN(SYSDATE, p_dob) / 12);
   RETURN v_age;
END;
/

-- Use in SQL
SELECT student_id, name, dob, get_student_age(dob) AS age
FROM students
WHERE student_id <= 105;

-- Use in PL/SQL
BEGIN
   DBMS_OUTPUT.PUT_LINE('Age of student 101: ' || get_student_age(DATE '2004-05-10'));
END;
/
```

`MONTHS_BETWEEN(SYSDATE, p_dob)` gives the completed months between birth and today; dividing by 12 and applying `TRUNC` gives whole years. Because it is a function (not a procedure) it returns a `NUMBER` and can be used directly inside a `SELECT` list.
