/**
 * MySQL 数据库连接工具
 */
import mysql from 'mysql2/promise';
import type { Pool, PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise';

let pool: Pool | null = null;

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit?: number;
}

/**
 * 获取默认配置（从环境变量读取）
 */
function getDefaultConfig(): DbConfig {
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'test',
    connectionLimit: parseInt(process.env.DB_POOL_SIZE || '10'),
  };
}

/**
 * 初始化数据库连接池
 */
export function initDb(config?: Partial<DbConfig>): Pool {
  if (pool) return pool;

  const finalConfig = { ...getDefaultConfig(), ...config };

  pool = mysql.createPool({
    host: finalConfig.host,
    port: finalConfig.port,
    user: finalConfig.user,
    password: finalConfig.password,
    database: finalConfig.database,
    connectionLimit: finalConfig.connectionLimit,
    waitForConnections: true,
    queueLimit: 0,
  });

  return pool;
}

/**
 * 获取连接池
 */
export function getPool(): Pool {
  if (!pool) {
    return initDb();
  }
  return pool;
}

/**
 * 执行查询（返回数据行）
 */
export async function query<T extends RowDataPacket[]>(
  sql: string,
  params?: any[]
): Promise<T> {
  const [rows] = await getPool().query<T>(sql, params);
  return rows;
}

/**
 * 执行单条查询
 */
export async function queryOne<T extends RowDataPacket>(
  sql: string,
  params?: any[]
): Promise<T | null> {
  const rows = await query<T[]>(sql, params);
  return rows[0] || null;
}

/**
 * 执行增删改操作
 */
export async function execute(
  sql: string,
  params?: any[]
): Promise<ResultSetHeader> {
  const [result] = await getPool().execute<ResultSetHeader>(sql, params);
  return result;
}

/**
 * 插入数据并返回插入的 ID
 */
export async function insert(
  table: string,
  data: Record<string, any>
): Promise<number> {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const placeholders = keys.map(() => '?').join(', ');

  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
  const result = await execute(sql, values);
  return result.insertId;
}

/**
 * 更新数据
 */
export async function update(
  table: string,
  data: Record<string, any>,
  where: string,
  whereParams?: any[]
): Promise<number> {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const setClause = keys.map((k) => `${k} = ?`).join(', ');

  const sql = `UPDATE ${table} SET ${setClause} WHERE ${where}`;
  const result = await execute(sql, [...values, ...(whereParams || [])]);
  return result.affectedRows;
}

/**
 * 删除数据
 */
export async function remove(
  table: string,
  where: string,
  whereParams?: any[]
): Promise<number> {
  const sql = `DELETE FROM ${table} WHERE ${where}`;
  const result = await execute(sql, whereParams);
  return result.affectedRows;
}

/**
 * 事务执行
 */
export async function transaction<T>(
  callback: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const conn = await getPool().getConnection();
  await conn.beginTransaction();

  try {
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

/**
 * 关闭连接池
 */
export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
