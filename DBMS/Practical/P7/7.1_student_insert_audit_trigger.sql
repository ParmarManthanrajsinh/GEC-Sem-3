-- Practical 7.1: Create Trigger to log student insertion.
-- Approach: AFTER INSERT row trigger on students writes a row into student_audit.

CREATE TABLE student_audit (
   id NUMBER GENERATED ALWAYS AS IDENTITY,
   student_id NUMBER,
   action_date DATE,
   action VARCHAR2(20)
);

CREATE OR REPLACE TRIGGER trg_student_insert
AFTER INSERT ON students
FOR EACH ROW
BEGIN
   INSERT INTO student_audit (student_id, action_date, action)
   VALUES (:NEW.student_id, SYSDATE, 'INSERT');
END;
/

-- Verification
INSERT INTO students (student_id, name, dob, email, department_id)
VALUES (999, 'Test Student', DATE '2004-01-01', 'test@example.com', 1);

SELECT * FROM student_audit;
