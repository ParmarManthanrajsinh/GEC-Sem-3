# Practical 7 — Solutions

## Q1. Create Trigger to log student insertion.

```sql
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
```

The `AFTER INSERT` row trigger fires once for every student inserted and records the new `student_id`, the date and the action in `student_audit`.

## Q2. Write a trigger for student table, which calculates total of 3 subjects and percentage and stores it in table for that particular record after insert.

```sql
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
```

The `students` table has no subject columns, so the marks live in `student_detail`; a `BEFORE INSERT` row trigger on that table computes `total` and `per` from the three subject marks before the record is stored.
