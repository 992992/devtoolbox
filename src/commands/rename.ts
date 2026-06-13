import { renameSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { globSync } from "glob";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput, throwError } from "../utils/error.js";

interface RenameOptions {
  args: string[];
  options: Record<string, unknown>;
}

export async function handler({ args, options }: RenameOptions): Promise<void> {
  const [pattern, replacement, ...fileArgs] = args;

  if (!pattern || replacement === undefined) {
    throwInvalidInput("请提供匹配模式和替换字符串: rename <pattern> <replacement> [files...]");
  }

  // 解析正则
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, "g");
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throwInvalidInput(`无效的正则表达式: ${message}`);
  }

  const dryRun = options["dry-run"] === true;
  const noClobber = options["no-clobber"] === true;

  // 收集文件列表
  let files: string[] = [];

  if (fileArgs.length === 0) {
    // 没有指定文件，使用当前目录所有文件
    files = readdirSync(".").filter((f) => {
      try {
        return statSync(f).isFile();
      } catch {
        return false;
      }
    });
  } else {
    for (const arg of fileArgs) {
      if (arg.includes("*") || arg.includes("?")) {
        // glob 模式
        const matched = globSync(arg, { nodir: true });
        files.push(...matched);
      } else {
        files.push(arg);
      }
    }
  }

  if (files.length === 0) {
    throwInvalidInput("没有找到匹配的文件");
  }

  const results: string[] = [];
  let renamed = 0;

  for (const file of files) {
    const fileName = basename(file);
    const newName = fileName.replace(regex, replacement);

    if (newName === fileName) {
      continue; // 未匹配
    }

    const newPath = join(dirname(file), newName);

    if (existsSync(newPath) && noClobber) {
      results.push(`⚠ 跳过（已存在）: ${file} → ${newName}`);
      continue;
    }

    if (dryRun) {
      results.push(`[预览] ${file} → ${newName}`);
    } else {
      try {
        renameSync(file, newPath);
        results.push(`✓ ${file} → ${newName}`);
        renamed++;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        results.push(`✗ 失败: ${file} → ${newName} (${message})`);
      }
    }
  }

  if (results.length === 0) {
    writeOutput("没有文件匹配该模式", options["output"] as string | undefined);
    return;
  }

  const summary = dryRun
    ? `\n--- 预览完成，共 ${results.length} 个文件将被重命名 ---`
    : `\n--- 完成，成功重命名 ${renamed} 个文件 ---`;

  writeOutput(results.join("\n") + summary, options["output"] as string | undefined);
}
