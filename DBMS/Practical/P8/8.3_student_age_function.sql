-- Practical 8.3: Write PLSQL Function to calculate and return student's age from date of birth.
-- Approach: MONTHS_BETWEEN(SYSDATE, dob) / 12, truncated to whole years.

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

-- Verification: use the function in SQL
SELECT student_id, name, dob, get_student_age(dob) AS age
FROM students
WHERE student_id <= 105;

-- Verification: use the function in PL/SQL
BEGIN
   DBMS_OUTPUT.PUT_LINE('Age of student 101: ' || get_student_age(DATE '2004-05-10'));
END;
/
