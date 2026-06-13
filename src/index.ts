#!/usr/bin/env node
import { Command } from "commander";
import { CliError } from "./types.js";

// 从 package.json 读取版本号
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const pkg = require("../package.json") as { version: string };

const program = new Command();

program
  .name("devtoolbox")
  .description("🛠️  通用开发者命令行工具箱")
  .version(pkg.version, "-v, --version", "显示版本号")
  .addHelpCommand("help [command]", "显示帮助信息");

// ─── JSON / YAML ──────────────────────────────────────────
program
  .command("json2yaml")
  .description("将 JSON 转换为 YAML")
  .argument("[input]", "JSON 字符串或文件路径（也可通过 stdin 管道传入）")
  .option("-i, --indent <number>", "YAML 缩进空格数", "2")
  .option("--no-color", "禁用彩色输出")
  .action(async (input: string | undefined, options: Record<string, string>) => {
    const { handler } = await import("./commands/json-yaml.js");
    await handler({ args: input ? [input] : [], options, mode: "json2yaml" });
  });

program
  .command("yaml2json")
  .description("将 YAML 转换为 JSON")
  .argument("[input]", "YAML 字符串或文件路径（也可通过 stdin 管道传入）")
  .option("--pretty", "美化 JSON 输出（缩进）", false)
  .option("--no-color", "禁用彩色输出")
  .action(async (input: string | undefined, options: Record<string, unknown>) => {
    const { handler } = await import("./commands/json-yaml.js");
    await handler({ args: input ? [input] : [], options, mode: "yaml2json" });
  });

// ─── Base64 ───────────────────────────────────────────────
program
  .command("base64")
  .description("Base64 编解码")
  .addCommand(
    new Command("encode")
      .description("编码为 Base64")
      .argument("[input]", "要编码的字符串")
      .option("--urlsafe", "使用 URL 安全 Base64")
      .action(async (input: string | undefined, options: Record<string, unknown>) => {
        const { handler } = await import("./commands/base64.js");
        await handler({ args: input ? [input] : [], options, mode: "encode" });
      }),
  )
  .addCommand(
    new Command("decode")
      .description("解码 Base64")
      .argument("[input]", "要解码的 Base64 字符串")
      .option("--urlsafe", "输入是 URL 安全 Base64")
      .action(async (input: string | undefined, options: Record<string, unknown>) => {
        const { handler } = await import("./commands/base64.js");
        await handler({ args: input ? [input] : [], options, mode: "decode" });
      }),
  );

// ─── Hash ─────────────────────────────────────────────────
program
  .command("hash")
  .description("计算字符串或文件的哈希值")
  .argument("[input]", "要计算哈希的字符串（省略则从 stdin 读取）")
  .option("-a, --algorithm <algo>", "哈希算法 (md5, sha1, sha256, sha512)", "sha256")
  .option("-f, --file <path>", "对文件内容计算哈希")
  .option("--no-color", "禁用彩色输出")
  .action(async (input: string | undefined, options: Record<string, string>) => {
    const { handler } = await import("./commands/hash.js");
    await handler({ args: input ? [input] : [], options });
  });

// ─── Timestamp ────────────────────────────────────────────
program
  .command("timestamp")
  .description("Unix 时间戳与日期互转")
  .argument("[input]", "Unix 时间戳或日期字符串")
  .option("-f, --format <fmt>", "输出格式 (使用 dayjs 格式)", "YYYY-MM-DD HH:mm:ss")
  .option("--ms", "输入是毫秒级时间戳", false)
  .option("-t, --timezone <tz>", "时区偏移 (如 +08:00)", "+08:00")
  .option("--no-color", "禁用彩色输出")
  .action(async (input: string | undefined, options: Record<string, unknown>) => {
    const { handler } = await import("./commands/timestamp.js");
    await handler({ args: input ? [input] : [], options });
  });

// ─── JWT ──────────────────────────────────────────────────
program
  .command("jwt")
  .description("解码 JWT Token（不验证签名）")
  .argument("[token]", "JWT 字符串")
  .option("--verify <secret>", "使用密钥验证 HMAC 签名")
  .option("--no-color", "禁用彩色输出")
  .action(async (input: string | undefined, options: Record<string, unknown>) => {
    const { handler } = await import("./commands/jwt.js");
    await handler({ args: input ? [input] : [], options });
  });

// ─── URL ──────────────────────────────────────────────────
program
  .command("url")
  .description("URL 编解码")
  .addCommand(
    new Command("encode")
      .description("URL 编码")
      .argument("[input]", "要编码的字符串")
      .option("--component", "使用 encodeURIComponent 模式", false)
      .action(async (input: string | undefined, options: Record<string, unknown>) => {
        const { handler } = await import("./commands/url.js");
        await handler({ args: input ? [input] : [], options, mode: "encode" });
      }),
  )
  .addCommand(
    new Command("decode")
      .description("URL 解码")
      .argument("[input]", "要解码的字符串")
      .option("--component", "使用 decodeURIComponent 模式", false)
      .action(async (input: string | undefined, options: Record<string, unknown>) => {
        const { handler } = await import("./commands/url.js");
        await handler({ args: input ? [input] : [], options, mode: "decode" });
      }),
  );

// ─── Port ─────────────────────────────────────────────────
program
  .command("port")
  .description("检测端口是否可用")
  .argument("<number>", "端口号")
  .option("-k, --kill", "显示占用端口的进程信息", false)
  .option("--no-color", "禁用彩色输出")
  .action(async (port: string, options: Record<string, unknown>) => {
    const { handler } = await import("./commands/port.js");
    await handler({ args: [port], options });
  });

// ─── Rename ───────────────────────────────────────────────
program
  .command("rename")
  .description("批量重命名文件（支持正则替换）")
  .argument("<pattern>", "正则匹配模式")
  .argument("<replacement>", "替换字符串（支持 $1, $2 等捕获组引用）")
  .argument("[files...]", "目标文件（支持 glob 模式）")
  .option("-d, --dry-run", "预览重命名结果，不实际执行", false)
  .option("--no-clobber", "不覆盖已存在的文件")
  .option("--no-color", "禁用彩色输出")
  .action(async (pattern: string, replacement: string, files: string[], options: Record<string, unknown>) => {
    const { handler } = await import("./commands/rename.js");
    await handler({ args: [pattern, replacement, ...files], options });
  });

// ─── Generate ─────────────────────────────────────────────
program
  .command("generate")
  .description("生成随机字符串或密码")
  .option("-l, --length <n>", "字符串长度", "32")
  .option("--no-numbers", "不含数字")
  .option("--no-symbols", "不含特殊符号")
  .option("--no-uppercase", "不含大写字母")
  .option("--no-lowercase", "不含小写字母")
  .option("-n, --count <n>", "生成个数", "1")
  .option("--no-color", "禁用彩色输出")
  .action(async (options: Record<string, string>) => {
    const { handler } = await import("./commands/generate.js");
    await handler({ args: [], options });
  });

// ─── 错误处理 ─────────────────────────────────────────────
async function main(): Promise<void> {
  try {
    await program.parseAsync(process.argv);
  } catch (err) {
    if (err instanceof CliError) {
      console.error(`\n❌ 错误: ${err.message}`);
      process.exit(err.exitCode);
    }
    console.error(`\n❌ 未知错误: ${err}`);
    process.exit(1);
  }
}

main();
