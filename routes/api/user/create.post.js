import { defineHandler, readBody } from "nitro/h3";
import { success, Errors } from "~/utils/response";
import { insert, queryOne } from "~/utils/db";

export default defineHandler(async (event) => {
  try {
    const body = await readBody(event);

    // 参数校验
    if (!body?.name || !body?.email) {
      return Errors.paramError("name 和 email 不能为空");
    }

    // 检查邮箱是否已存在
    const existing = await queryOne("SELECT id FROM users WHERE email = ?", [
      body.email,
    ]);

    if (existing) {
      return Errors.duplicate("该邮箱已被注册");
    }

    // 插入用户
    const userId = await insert("users", {
      name: body.name,
      email: body.email,
      created_at: new Date(),
    });

    return success({
      id: userId,
      message: "用户创建成功",
    });
  } catch (error) {
    console.error("创建用户失败:", error);
    return Errors.dbError("创建用户失败");
  }
});
