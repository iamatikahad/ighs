// One-off: run selected SQL scripts as IGSH_SYS via sqlplus stdin.
// Usage: node scripts/run-sql.js triggers.sql seed.sql
const { execFileSync } = require('child_process');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const sqlplus = 'C:\\app\\product\\12.1.0\\dbhome_1\\bin\\sqlplus.exe';
const dir = path.join(__dirname, '..', '..', 'database');
const connect = `CONNECT ${process.env.ORACLE_APP_USER || 'IGSH_SYS'}/${process.env.ORACLE_APP_PASSWORD || 'igsh_123'}@${process.env.ORACLE_CONNECT_STRING}`;

for (const f of process.argv.slice(2)) {
  const file = path.join(dir, f);
  console.log('--- ' + f);
  const input = `${connect}\nWHENEVER SQLERROR EXIT FAILURE\n@${file}\nEXIT\n`;
  execFileSync(sqlplus, ['-L', '-S', '/nolog'], {
    input, stdio: ['pipe', 'inherit', 'inherit'],
    env: { ...process.env, NLS_LANG: 'AMERICAN_AMERICA.AL32UTF8' },
  });
}
console.log('DONE');
