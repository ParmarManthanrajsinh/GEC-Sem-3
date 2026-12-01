-- Practical 8.2: Create a procedure to assign a faculty member to a course.
-- Approach: Insert into course_faculty; trap DUP_VAL_ON_INDEX for an existing pair.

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

-- Verification
BEGIN
   assign_faculty(201, 301, 3);
END;
/

SELECT * FROM course_faculty WHERE course_id = 201;
