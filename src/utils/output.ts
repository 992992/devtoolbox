import { writeFileSync } from "node:fs";

/**
 * 写入输出：优先写入文件，否则输出到 stdout。
 */
export function writeOutput(
  content: string,
  outputFile?: string,
): void {
  if (outputFile) {
    writeFileSync(outputFile, content, "utf-8");
    return;
  }
  process.stdout.write(content);
  // 如果不是以换行结尾，补充换行
  if (!content.endsWith("\n")) {
    process.stdout.write("\n");
  }
}

/**
 * 在 quiet 模式下，只打印纯数据（无装饰前缀）。
 */
export function logQuiet(data: string): void {
  process.stdout.write(data);
  if (!data.endsWith("\n")) {
    process.stdout.write("\n");
  }
}
