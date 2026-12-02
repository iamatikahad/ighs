#!/usr/bin/env node
/**
 * db-setup.js — provision the ISLAM_GANTI_SCHOOL schema on the existing
 * Oracle Database 12c instance and load all application objects.
 *
 * Reads backend/.env:
 *   ORACLE_CONNECT_STRING  e.g. localhost:1521/MNC
 *   ORACLE_ADMIN_USER      privileged account (SYSTEM/SYS) — needed only if
 *                          the app user does not exist yet
 *   ORACLE_ADMIN_PASSWORD  privileged password — needed only if app user missing
 *   ORACLE_APP_USER        default ISLAM_GANTI_SCHOOL
 *   ORACLE_APP_PASSWORD    app user password (auto-generated & written to .env if blank)
 *
 * Usage:  npm run db:setup   (from backend/)
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const oracledb = require('oracledb');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CONNECT = process.env.ORACLE_CONNECT_STRING;
const APP_USER = (process.env.ORACLE_APP_USER || 'ISLAM_GANTI_SCHOOL').toUpperCase();
let APP_PASS = process.env.ORACLE_APP_PASSWORD;
const ADMIN_USER = process.env.ORACLE_ADMIN_USER;
const ADMIN_PASS = process.env.ORACLE_ADMIN_PASSWORD;

const DB_DIR = path.join(__dirname, '..', '..', 'database');
const SCRIPTS = ['sequences.sql', 'schema.sql', 'schema_v2.sql', 'triggers.sql', 'seed.sql'];
const ENV_PATH = path.join(__dirname, '..', '.env');

function findSqlplus() {
  const candidates = [
    process.env.ORACLE_HOME && path.join(process.env.ORACLE_HOME, 'bin', 'sqlplus.exe'),
    'C:\\app\\product\\12.1.0\\dbhome_1\\bin\\sqlplus.exe',
    'C:\\oracle\\product\\12.1.0\\dbhome_1\\bin\\sqlplus.exe',
    'C:\\app\\Atik\\product\\12.1.0\\dbhome_1\\bin\\sqlplus.exe',
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return c;
  try { return execFileSync('where', ['sqlplus'], { encoding: 'utf8' }).split(/\r?\n/)[0].trim(); }
  catch { throw new Error('sqlplus.exe not found. Install Oracle client tools or set ORACLE_HOME.'); }
}

async function tryConnect(user, pass) {
  try {
    const conn = await oracledb.getConnection({ user, password: pass, connectString: CONNECT });
    return conn;
  } catch (e) {
    if (e.errorNum === 1017 || /ORA-01017/.test(e.message)) return null; // bad credentials
    throw e;
  }
}

async function userExists(conn, name) {
  const r = await conn.execute(
    `SELECT COUNT(*) C FROM ALL_USERS WHERE USERNAME = :1`, [name],
    { outFormat: oracledb.OUT_FORMAT_OBJECT });
  return Number(r.rows[0].C) > 0;
}

function runSqlScript(sqlplus, user, pass, file) {
  const sql = path.join(DB_DIR, file);
  console.log(`  running ${file} ...`);
  // Feed CONNECT + script via stdin so the password never appears in process args
  const input = `CONNECT ${user}/${pass}@${CONNECT}\nWHENEVER SQLERROR EXIT FAILURE\n@${sql}\nEXIT\n`;
  execFileSync(sqlplus, ['-L', '-S', '/nolog'], {
    input,
    stdio: ['pipe', 'inherit', 'inherit'],
    env: { ...process.env, NLS_LANG: 'AMERICAN_AMERICA.AL32UTF8' },
  });
}

function persistEnvVars(vars) {
  let env = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, 'utf8') : '';
  for (const [k, v] of Object.entries(vars)) {
    if (new RegExp(`^${k}=`, 'm').test(env)) {
      env = env.replace(new RegExp(`^${k}=.*$`, 'm'), `${k}=${v}`);
    } else {
      env += `\n${k}=${v}\n`;
    }
  }
  fs.writeFileSync(ENV_PATH, env);
}

(async () => {
  oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
  if (!CONNECT) throw new Error('ORACLE_CONNECT_STRING is not set in backend/.env');

  console.log(`Target: ${CONNECT}   app schema: ${APP_USER}`);
  const sqlplus = findSqlplus();
  console.log(`sqlplus: ${sqlplus}`);

  // --- 1. Try connecting directly as the app user first ---
  let appConn = APP_PASS ? await tryConnect(APP_USER, APP_PASS) : null;

  if (!appConn) {
    // --- 2. Need admin to create the user ---
    if (!ADMIN_USER || !ADMIN_PASS) {
      throw new Error(
        `${APP_USER} does not exist or password is wrong.\n` +
        `Set ORACLE_ADMIN_USER and ORACLE_ADMIN_PASSWORD in backend/.env (e.g. SYSTEM), then re-run.`);
    }
    const adminConn = await tryConnect(ADMIN_USER, ADMIN_PASS);
    if (!adminConn) throw new Error(`Admin login failed for ${ADMIN_USER} (ORA-01017). Check backend/.env.`);
    try {
      if (!(await userExists(adminConn, APP_USER))) {
        if (!APP_PASS) {
          APP_PASS = crypto.randomBytes(12).toString('base64').replace(/[^a-zA-Z0-9]/g, '') + 'Aa1!';
        }
        const safe = APP_PASS.replace(/"/g, '');
        console.log(`Creating user ${APP_USER} ...`);
        await adminConn.execute(`CREATE USER ${APP_USER} IDENTIFIED BY "${safe}"`);
        await adminConn.execute(`GRANT CONNECT, RESOURCE TO ${APP_USER}`);
        // Oracle 12c: RESOURCE no longer includes UNLIMITED TABLESPACE
        await adminConn.execute(`ALTER USER ${APP_USER} QUOTA UNLIMITED ON USERS`);
        await adminConn.execute(`ALTER USER ${APP_USER} QUOTA UNLIMITED ON TEMP`);
        console.log('  created + granted CONNECT, RESOURCE');
        persistEnvVars({ ORACLE_APP_PASSWORD: APP_PASS, ORACLE_PASSWORD: APP_PASS });
        console.log('  app credentials written to backend/.env');
      } else {
        console.log(`User ${APP_USER} exists but ORACLE_APP_PASSWORD is missing/invalid in backend/.env.`);
        throw new Error('Set ORACLE_APP_PASSWORD to the existing user\'s password, or drop/recreate the user.');
      }
    } finally {
      await adminConn.close();
    }
    appConn = await tryConnect(APP_USER, APP_PASS);
    if (!appConn) throw new Error('Could not connect as newly created app user.');
  } else {
    console.log(`Connected as existing user ${APP_USER}.`);
  }

  // --- 3. Check existing objects ---
  const conn = await oracledb.getConnection({ user: APP_USER, password: APP_PASS, connectString: CONNECT });
  const count = async (sql) => Number((await conn.execute(sql, [], { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows[0].C);
  const existingTables = await count(`SELECT COUNT(*) C FROM USER_TABLES`);

  const scriptsOnly = process.argv.includes('--scripts-only');
  if (existingTables > 0 && !process.argv.includes('--reset') && !scriptsOnly) {
    console.log(`Schema already present (${existingTables} tables). Skipping DDL. Use --reset to rebuild or --scripts-only to re-run scripts.`);
    await conn.close();
  } else {
    if (existingTables > 0 && process.argv.includes('--reset')) {
      console.log('--reset: dropping all objects in app schema ...');
      for (const t of (await conn.execute(`SELECT TABLE_NAME N FROM USER_TABLES`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows)
        await conn.execute(`DROP TABLE ${t.N} CASCADE CONSTRAINTS PURGE`);
      for (const s of (await conn.execute(`SELECT SEQUENCE_NAME N FROM USER_SEQUENCES`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows)
        await conn.execute(`DROP SEQUENCE ${s.N}`);
      for (const g of (await conn.execute(`SELECT TRIGGER_NAME N FROM USER_TRIGGERS`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows)
        await conn.execute(`DROP TRIGGER ${g.N}`);
      await conn.commit();
    }
    await conn.close();

    // --- 4. Load schema objects via SQL*Plus (handles / and PL/SQL blocks) ---
    for (const f of SCRIPTS) runSqlScript(sqlplus, APP_USER, APP_PASS, f);
  }

  // --- 5. Verify ---
  const vconn = await oracledb.getConnection({ user: APP_USER, password: APP_PASS, connectString: CONNECT });
  try {
    const conn = vconn;
    const q = async (sql) => (await conn.execute(sql, [], { outFormat: oracledb.OUT_FORMAT_OBJECT })).rows[0].C;
    const tables = await q(`SELECT COUNT(*) C FROM USER_TABLES`);
    const seqs = await q(`SELECT COUNT(*) C FROM USER_SEQUENCES`);
    const trgs = await q(`SELECT COUNT(*) C FROM USER_TRIGGERS`);
    const views = await q(`SELECT COUNT(*) C FROM USER_VIEWS`);
    console.log(`\nVerified in ${APP_USER}: ${tables} tables, ${seqs} sequences, ${trgs} triggers, ${views} views.`);
    if (Number(tables) < 20) throw new Error(`Only ${tables} tables found — schema incomplete.`);
    console.log('Database setup complete.');
  } finally {
    await conn.close();
  }
})().catch((e) => { console.error('\nSETUP FAILED:', e.message); process.exit(1); });
