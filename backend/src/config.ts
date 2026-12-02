import 'dotenv/config';
import path from 'path';

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4002),
  oracle: {
    user: process.env.ORACLE_USER || '',
    password: process.env.ORACLE_PASSWORD || '',
    connectString: process.env.ORACLE_CONNECT_STRING || '',
    poolMin: 0,
    poolMax: 10,
  },
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  uploadDir: path.resolve(process.env.PUBLIC_DIR || path.join(__dirname, '..', '..', 'uploads')),
  uploadMaxMb: Number(process.env.UPLOAD_MAX_SIZE_MB || 10),
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5174,http://localhost:5177').split(',').map(s => s.trim()).filter(Boolean),
};
