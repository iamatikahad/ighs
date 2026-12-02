-- ============================================================
-- ONE-TIME SETUP: create the IGSH_SYS application schema user.
-- Run this script ONCE as SYS or SYSTEM (a privileged account).
-- It does NOT modify any existing users, schemas, or data.
--
-- SQL*Plus:
--   sqlplus SYS/<sys_password>@//localhost:1521/MNC @create_igsh_sys.sql
-- or connect as SYSTEM in SQL Developer and run this file.
-- ============================================================

-- Create the application schema user (only if it does not already exist)
DECLARE
  v_count NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM ALL_USERS WHERE USERNAME = 'IGSH_SYS';
  IF v_count = 0 THEN
    EXECUTE IMMEDIATE 'CREATE USER IGSH_SYS IDENTIFIED BY "igsh_123"';
    DBMS_OUTPUT.PUT_LINE('User IGSH_SYS created.');
  ELSE
    DBMS_OUTPUT.PUT_LINE('User IGSH_SYS already exists — left unchanged.');
  END IF;
END;
/

-- Least-privilege grants for an application schema
GRANT CONNECT TO IGSH_SYS;
GRANT RESOURCE TO IGSH_SYS;
GRANT CREATE VIEW TO IGSH_SYS;

-- Explicit tablespace quota (safe even if RESOURCE already grants it)
ALTER USER IGSH_SYS QUOTA UNLIMITED ON USERS;

COMMIT;

-- Verify
SELECT username, account_status FROM all_users WHERE username = 'IGSH_SYS';
