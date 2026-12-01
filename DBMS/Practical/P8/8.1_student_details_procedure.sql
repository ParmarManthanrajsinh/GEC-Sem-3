-- Practical 8.1: Create a procedure that takes student_id as input and print Details.
-- Approach: IN parameter, SELECT INTO the row, print with DBMS_OUTPUT, handle NO_DATA_FOUND.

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

-- Verification
BEGIN
   get_student_details(101);
END;
/
