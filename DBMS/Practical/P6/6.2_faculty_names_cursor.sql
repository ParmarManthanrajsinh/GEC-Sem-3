-- Practical 6.2: To use an explicit cursor to fetch and display faculty Names.
-- Approach: declare a cursor on faculty, fetch each row into a %ROWTYPE variable and print it.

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
