-- Oracle 12c triggers
-- 1) Audit logging on admission applications (row-level).
-- 2) Generic updated_at maintenance for NOTICES.

CREATE OR REPLACE TRIGGER TRG_AUDIT_ADMISSIONS
BEFORE INSERT OR UPDATE OR DELETE ON ADMISSION_APPLICATIONS
FOR EACH ROW
DECLARE
    v_action  VARCHAR2(10);
    v_app_id  NUMBER;
    v_details VARCHAR2(1000);
BEGIN
    IF INSERTING THEN
        v_action := 'INSERT'; v_app_id := :NEW.APPLICATION_ID;
        v_details := 'New application ' || :NEW.APPLICATION_NO;
    ELSIF UPDATING THEN
        v_action := 'UPDATE'; v_app_id := :NEW.APPLICATION_ID;
        v_details := 'Status -> ' || :NEW.STATUS;
    ELSE
        v_action := 'DELETE'; v_app_id := :OLD.APPLICATION_ID;
        v_details := 'Deleted application ' || :OLD.APPLICATION_NO;
    END IF;

    INSERT INTO AUDIT_LOGS (ACTION, ENTITY, ENTITY_ID, DETAILS)
    VALUES (v_action, 'ADMISSION_APPLICATIONS', TO_CHAR(v_app_id), v_details);
END;
/

CREATE OR REPLACE TRIGGER TRG_NOTICES_AUDIT
BEFORE UPDATE ON NOTICES
FOR EACH ROW
BEGIN
    INSERT INTO AUDIT_LOGS (ACTION, ENTITY, ENTITY_ID, DETAILS)
    VALUES ('UPDATE', 'NOTICES', TO_CHAR(:NEW.NOTICE_ID),
            'Notice updated: ' || :NEW.TITLE_EN);
END;
/

-- Touch helper: keep CREATED_AT on insert if the column is omitted
CREATE OR REPLACE TRIGGER TRG_AUDIT_LOGS_DEFAULT
BEFORE INSERT ON AUDIT_LOGS
FOR EACH ROW
BEGIN
    :NEW.CREATED_AT := NVL(:NEW.CREATED_AT, SYSDATE);
END;
/
