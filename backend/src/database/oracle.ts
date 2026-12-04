import oracledb from 'oracledb';
import { config } from '../config';

let pool: oracledb.Pool | null = null;

export async function initPool(): Promise<void> { //connetion of database for query
  oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
  oracledb.fetchAsString = [oracledb.CLOB, oracledb.NCLOB];
  pool = await oracledb.createPool({ //group of connections to the database, which can be reused for multiple queries
    user: config.oracle.user,
    password: config.oracle.password,
    connectString: config.oracle.connectString,
    poolMin: config.oracle.poolMin,
    poolMax: config.oracle.poolMax,
    poolIncrement: 1,
  });
  const conn = await pool.getConnection();
  try { await refreshNationalColumns(conn); } finally { await conn.close(); }
}

export function getPool(): oracledb.Pool { //get the connection of database for query
  if (!pool) throw new Error('Oracle pool not initialized');
  return pool;
}
// Close the pool and release all connections (e.g. on app shutdown)
export async function closePool(): Promise<void> { 
  if (pool) { await pool.close(10); pool = null; }
}

function normalize(v: any): any {
  if (v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  if (v && typeof v === 'object' && typeof v.getData === 'function') {
    // LOB placeholder — fetchAsString handles CLOB; leave as-is otherwise
    return v;
  }
  return v;
}

// Columns stored as NVARCHAR2 / NCLOB (DB charset is WE8MSWIN1252, national
// charset AL16UTF16). String binds to these MUST use DB_TYPE_NVARCHAR /
// DB_TYPE_NCLOB or non-ASCII (e.g. Bengali) text is corrupted.
// Populated dynamically from USER_TAB_COLUMNS at pool init so every
// national/NCLOB column in the schema is covered automatically.
const NV_COLS = new Set<string>();
const NCLOB_COLS = new Set<string>();
const DATE_COLS = new Set<string>();

export async function refreshNationalColumns(conn?: oracledb.Connection): Promise<void> {
  const own = !conn;
  const c = conn || (await getPool().getConnection());
  try {
    const r = await c.execute(
      `SELECT COLUMN_NAME, DATA_TYPE FROM USER_TAB_COLUMNS
        WHERE DATA_TYPE IN ('NVARCHAR2','NCLOB','DATE')`);
    NV_COLS.clear(); NCLOB_COLS.clear(); DATE_COLS.clear();
    for (const row of (r.rows || []) as any[]) {
      if (row.DATA_TYPE === 'NCLOB') NCLOB_COLS.add(row.COLUMN_NAME);
      else if (row.DATA_TYPE === 'NVARCHAR2') NV_COLS.add(row.COLUMN_NAME);
      else if (row.DATA_TYPE === 'DATE') DATE_COLS.add(row.COLUMN_NAME);
    }
  } finally { if (own) await (c as oracledb.Connection).close(); }
}

// True when the column's Oracle type is DATE — drives safe TO_DATE binding
// regardless of column naming (e.g. DATE_OF_BIRTH doesn't end in _DATE).
export function isDateCol(col: string): boolean {
  return DATE_COLS.has(col);
}

// Normalize common date inputs to 'YYYY-MM-DD' for TO_DATE binds.
// Returns null for empty/unparseable values (stored as NULL, never crashes).
export function normDate(v: any): string | null {
  if (v === null || v === undefined || v === '') return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  const s = String(v).trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);              // YYYY-MM-DD[THH:mm...]
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);      // DD/MM/YYYY (BD convention)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const t = Date.parse(s);
  return isNaN(t) ? null : new Date(t).toISOString().slice(0, 10);
}

// Wrap a bind value with the correct Oracle type for national/NCLOB columns.
export function B(col: string, v: any): any {
  if (v === null || v === undefined) return null;
  if (NV_COLS.has(col)) return { val: v, type: oracledb.DB_TYPE_NVARCHAR };
  if (NCLOB_COLS.has(col)) return { val: v, type: oracledb.DB_TYPE_NCLOB };
  return v;
}

export async function query<T = any>(sql: string, binds: any[] = []): Promise<T[]> {
  const conn = await getPool().getConnection();
  try {
    const result = await conn.execute(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT });
    const rows = (result.rows || []) as any[];
    for (const row of rows) for (const k of Object.keys(row)) row[k] = normalize(row[k]);
    return rows as T[];
  } finally {
    await conn.close();
  }
}

export async function queryOne<T = any>(sql: string, binds: any[] = []): Promise<T | null> {
  const rows = await query<T>(sql, binds);
  return rows[0] || null;
}

export async function execute(sql: string, binds: any[] = []): Promise<number> {
  const conn = await getPool().getConnection();
  try {
    const result = await conn.execute(sql, binds, { autoCommit: true });
    return result.rowsAffected || 0;
  } finally {
    await conn.close();
  }
}

// Transactional helper — pass a callback receiving a dedicated connection.
export async function withTransaction<T>(fn: (conn: oracledb.Connection) => Promise<T>): Promise<T> {
  const conn = await getPool().getConnection();
  try {
    await conn.execute('SET TRANSACTION READ WRITE');
    const out = await fn(conn);
    await conn.commit();
    return out;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    await conn.close();
  }
}
