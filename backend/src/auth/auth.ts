import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query, queryOne, execute } from '../database/oracle';
import { config } from '../config';

export interface AuthUser {
  userId: number;
  username: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

declare global {
  namespace Express {
    interface Request { user?: AuthUser }
  }
}

async function logLogin(username: string, userType: string, success: number): Promise<void> {
  try { await execute(`INSERT INTO LOGIN_HISTORY (USERNAME, USER_TYPE, SUCCESS) VALUES (:1,:2,:3)`, [username, userType, success]); }
  catch { /* history must never block login */ }
}

export async function login(username: string, password: string): Promise<{ token: string; user: AuthUser } | null> {
  const row = await queryOne<any>(
    `SELECT u.USER_ID, u.USERNAME, u.FULL_NAME, u.PASSWORD_HASH, u.IS_ACTIVE,
            (SELECT LISTAGG(r.ROLE_CODE, ',') WITHIN GROUP (ORDER BY r.ROLE_CODE)
               FROM USER_ROLES ur JOIN ROLES r ON r.ROLE_ID = ur.ROLE_ID
              WHERE ur.USER_ID = u.USER_ID) AS ROLES,
            (SELECT LISTAGG(p.PERMISSION_CODE, ',') WITHIN GROUP (ORDER BY p.PERMISSION_CODE)
               FROM USER_ROLES ur
               JOIN ROLE_PERMISSIONS rp ON rp.ROLE_ID = ur.ROLE_ID
               JOIN PERMISSIONS p ON p.PERMISSION_ID = rp.PERMISSION_ID
              WHERE ur.USER_ID = u.USER_ID) AS PERMS
       FROM USERS u WHERE UPPER(u.USERNAME) = UPPER(:1)`,
    [username]
  );
  if (!row || row.IS_ACTIVE !== 1) { await logLogin(username, 'ADMIN', 0); return null; }
  const ok = await bcrypt.compare(password, row.PASSWORD_HASH);
  if (!ok) { await logLogin(username, 'ADMIN', 0); return null; }
  await logLogin(username, 'ADMIN', 1);

  await execute('UPDATE USERS SET LAST_LOGIN = SYSDATE WHERE USER_ID = :1', [row.USER_ID]);

  const user: AuthUser = {
    userId: row.USER_ID,
    username: row.USERNAME,
    fullName: row.FULL_NAME,
    roles: row.ROLES ? row.ROLES.split(',') : [],
    permissions: row.PERMS ? row.PERMS.split(',') : [],
  };
  const token = jwt.sign(
    { sub: user.userId, username: user.username, roles: user.roles, perms: user.permissions },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
  return { token, user };
}

export function authRequired(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const payload: any = jwt.verify(token, config.jwtSecret);
    req.user = {
      userId: payload.sub,
      username: payload.username,
      fullName: payload.fullName || payload.username,
      roles: payload.roles || [],
      permissions: payload.perms || [],
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requirePerm(...perms: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const u = req.user;
    if (!u) return res.status(401).json({ error: 'Unauthorized' });
    if (u.roles.includes('ADMIN')) return next();
    if (perms.some(p => u.permissions.includes(p))) return next();
    res.status(403).json({ error: 'Forbidden' });
  };
}
