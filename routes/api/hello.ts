import { defineHandler, getQuery } from "nitro/h3";
import { success, Errors } from "~/utils/response";

export default defineHandler((event) => {
  // 获取查询参数
  const query = getQuery(event);
  const name = query.name as string;

  // 参数校验示例
  if (!name) {
    return Errors.paramError("缺少 name 参数");
  }

  // 成功响应
  return success({
    message: `Hello, ${name}!`,
    time: new Date().toISOString(),
  });
});
