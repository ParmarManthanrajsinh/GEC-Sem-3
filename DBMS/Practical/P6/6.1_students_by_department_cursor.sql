-- Practical 6.1: Create a PL/SQL block that uses a cursor to list all students from a specific department (e.g., 'Computer Engineering').
-- Approach: explicit cursor joins students to departments, filtered by department name.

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
