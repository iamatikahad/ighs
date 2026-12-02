// Fix Bengali seed text stored as mojibake — writes proper UTF-8 via bind params.
const oracledb = require('oracledb');
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const settings = {
  school_name_bn: 'ইসলাম গাঁটি উচ্চ বিদ্যালয়',
  tagline_bn: 'একটি উজ্জ্বল ভবিষ্যতের জন্য শিক্ষা',
};
const pages = {
  home: 'হোম', about: 'আমাদের সম্পর্কে', history: 'ইতিহাস',
  mission: 'লক্ষ্য ও উদ্দেশ্য', headteacher: 'প্রধান শিক্ষকের বার্তা',
  committee: 'ব্যবস্থাপনা কমিটি', teachers: 'শিক্ষক ও কর্মচারী',
  academics: 'একাডেমিক তথ্য', admission: 'ভর্তি তথ্য',
  privacy: 'গোপনীয়তা নীতি', videos: 'ভিডিও গ্যালারি',
};
const classes = {
  CLASS_6: 'ষষ্ঠ শ্রেণি', CLASS_7: 'সপ্তম শ্রেণি', CLASS_8: 'অষ্টম শ্রেণি',
  CLASS_9: 'নবম শ্রেণি', CLASS_10: 'দশম শ্রেণি (এসএসসি)',
  CLASS_11: 'একাদশ শ্রেণি (এইচএসসি)', CLASS_12: 'দ্বাদশ শ্রেণি (এইচএসসি)',
};

(async () => {
  const c = await oracledb.getConnection({
    user: process.env.ORACLE_APP_USER || 'IGSH_SYS',
    password: process.env.ORACLE_APP_PASSWORD || 'igsh_123',
    connectString: process.env.ORACLE_CONNECT_STRING,
  });
  for (const [k, v] of Object.entries(settings))
    await c.execute("UPDATE SCHOOL_SETTINGS SET SETTING_VALUE=:1 WHERE SETTING_KEY=:2 AND LANG='bn'", [{val:v,type:oracledb.DB_TYPE_NVARCHAR}, k]);
  for (const [slug, bn] of Object.entries(pages))
    await c.execute('UPDATE WEBSITE_PAGES SET TITLE_BN=:1 WHERE SLUG=:2', [{val:bn,type:oracledb.DB_TYPE_NVARCHAR}, slug]);
  for (const [code, bn] of Object.entries(classes))
    await c.execute('UPDATE CLASSES SET NAME_BN=:1 WHERE CLASS_CODE=:2', [{val:bn,type:oracledb.DB_TYPE_NVARCHAR}, code]);
  await c.commit();
  const chk = await c.execute("SELECT SETTING_VALUE V FROM SCHOOL_SETTINGS WHERE SETTING_KEY='school_name_bn' AND LANG='bn'");
  console.log('verify:', chk.rows[0].V);
  await c.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
