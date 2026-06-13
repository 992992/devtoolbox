import { randomBytes } from "node:crypto";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

interface GenerateOptions {
  args: string[];
  options: Record<string, unknown>;
}

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

function generatePassword(
  length: number,
  charsets: string[],
): string {
  const combined = charsets.join("");
  if (!combined) {
    throwInvalidInput("至少需要一种字符集");
  }

  const bytes = randomBytes(length * 2);
  const result: string[] = [];

  // 确保每个字符集至少有一个字符
  for (const charset of charsets) {
    const idx = bytes[result.length]! % charset.length;
    result.push(charset[idx]!);
  }

  // 填充剩余长度
  for (let i = result.length; i < length; i++) {
    const idx = bytes[i]! % combined.length;
    result.push(combined[idx]!);
  }

  // Fisher-Yates 洗牌
  for (let i = result.length - 1; i > 0; i--) {
    const j = bytes[length + i]! % (i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }

  return result.join("");
}

export async function handler({ options }: GenerateOptions): Promise<void> {
  const length = parseInt(String(options["length"] ?? "32"), 10);

  if (isNaN(length) || length < 1 || length > 1024) {
    throwInvalidInput(`无效的长度: ${options["length"]}（范围: 1-1024）`);
  }

  const count = parseInt(String(options["count"] ?? "1"), 10);
  if (isNaN(count) || count < 1 || count > 100) {
    throwInvalidInput(`无效的个数: ${options["count"]}（范围: 1-100）`);
  }

  const charsets: string[] = [];
  if (options["uppercase"] !== false) charsets.push(UPPERCASE);
  if (options["lowercase"] !== false) charsets.push(LOWERCASE);
  if (options["numbers"] !== false) charsets.push(NUMBERS);
  if (options["symbols"] !== false) charsets.push(SYMBOLS);

  const results: string[] = [];
  for (let i = 0; i < count; i++) {
    results.push(generatePassword(length, charsets));
  }

  writeOutput(results.join("\n"), options["output"] as string | undefined);
}
