-- Practical 7.2: Trigger that calculates total of 3 subjects and percentage and stores it in the table after insert.
-- Approach: BEFORE INSERT row trigger on student_detail fills :NEW.total and :NEW.per before the row is written.

CREATE TABLE student_detail (
   tid    NUMBER(4),
   name   VARCHAR2(20),
   subj1  NUMBER(10),
   subj2  NUMBER(10),
   subj3  NUMBER(10),
   total  NUMBER(10),
   per    NUMBER(10)
);

CREATE OR REPLACE TRIGGER trg_student_detail
BEFORE INSERT ON student_detail
FOR EACH ROW
BEGIN
   :NEW.total := :NEW.subj1 + :NEW.subj2 + :NEW.subj3;
   :NEW.per   := (:NEW.total * 100) / 300;
END;
/

-- Verification
INSERT INTO student_detail (tid, name, subj1, subj2, subj3)
VALUES (1, 'Khushi Shah', 78, 85, 90);

SELECT tid, name, subj1, subj2, subj3, total, per FROM student_detail;
