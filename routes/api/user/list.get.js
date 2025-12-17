import { defineHandler, getQuery } from "nitro/h3";
import { success, Errors } from "~/utils/response";
import { query } from "~/utils/db";

export default defineHandler(async (event) => {
  try {
    const params = getQuery(event);
    const page = Number(params.page) || 1;
    const pageSize = Number(params.pageSize) || 10;
    const offset = (page - 1) * pageSize;

    // 查询用户列表
    const users = await query(
      "SELECT id, name, email, created_at FROM users LIMIT ? OFFSET ?",
      [pageSize, offset]
    );

    // 查询总数
    const [countResult] = await query("SELECT COUNT(*) as total FROM users");

    return success({
      list: users,
      pagination: {
        page,
        pageSize,
        total: countResult?.total || 0,
      },
    });
  } catch (error) {
    console.error("查询用户列表失败:", error);
    return Errors.dbError("查询用户列表失败");
  }
});
