// Minimal typings for node-oracledb (package ships without bundled .d.ts in this install).
declare module 'oracledb' {
  export const OUT_FORMAT_OBJECT: number;
  export const OUT_FORMAT_ARRAY: number;
  export const CLOB: any;
  export const NCLOB: any;
  export const BLOB: number;
  export const NUMBER: number;
  export const STRING: number;
  export const DATE: number;
  export const BIND_OUT: number;
  export const DB_TYPE_NVARCHAR: any;
  export const DB_TYPE_NCLOB: any;
  export const DB_TYPE_VARCHAR: any;
  export const DB_TYPE_NCHAR: any;
  export let outFormat: number;
  export let fetchAsString: number[];
  export let fetchAsBuffer: number[];

  export interface PoolAttributes {
    user: string; password: string; connectString: string;
    poolMin?: number; poolMax?: number; poolIncrement?: number;
  }
  export interface ExecuteOptions {
    outFormat?: number; autoCommit?: boolean;
  }
  export interface ExecuteResult {
    rows?: any[]; rowsAffected?: number; outBinds?: any[]; metaData?: any[];
  }
  export interface Connection {
    execute(sql: string, binds?: any[], options?: ExecuteOptions): Promise<ExecuteResult>;
    commit(): Promise<void>;
    rollback(): Promise<void>;
    close(): Promise<void>;
  }
  export interface Pool {
    getConnection(): Promise<Connection>;
    close(timeout?: number): Promise<void>;
  }
  export function createPool(attrs: PoolAttributes): Promise<Pool>;
}
