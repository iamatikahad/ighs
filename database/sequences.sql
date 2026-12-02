-- Oracle 12c sequence-style helpers.
-- IDENTITY columns are used for primary keys (Oracle 12c supports GENERATED ALWAYS AS IDENTITY).
-- These sequences are kept for reference / legacy numbering such as application numbers.

CREATE SEQUENCE APP_NO_SEQ START WITH 1000 INCREMENT BY 1 NOCACHE;

CREATE SEQUENCE NOTICE_SEQ START WITH 1 INCREMENT BY 1 NOCACHE;

CREATE SEQUENCE NEWS_SEQ START WITH 1 INCREMENT BY 1 NOCACHE;
