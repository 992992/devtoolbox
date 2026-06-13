import { createHash, type BinaryToTextEncoding } from "node:crypto";
import { readFileSync } from "node:fs";
import { getInput } from "../utils/stdin.js";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

const VALID_ALGOS = ["md5", "sha1", "sha256", "sha384", "sha512"] as const;
type Algo = (typeof VALID_ALGOS)[number];

interface HashOptions {
  args: string[];
  options: Record<string, string>;
}

export async function handler({ args, options }: HashOptions): Promise<void> {
  const algo = (options["algorithm"] ?? "sha256").toLowerCase() as Algo;

  if (!VALID_ALGOS.includes(algo)) {
    throwInvalidInput(`无效的哈希算法: ${algo}，支持: ${VALID_ALGOS.join(", ")}`);
  }

  let content: string;

  // 优先处理 --file 选项
  if (options["file"]) {
    try {
      content = readFileSync(options["file"], "utf-8");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throwInvalidInput(`无法读取文件: ${message}`);
    }
  } else {
    const { text } = await getInput(args);
    if (!text) {
      throwInvalidInput("请提供要计算哈希的字符串或使用 --file 指定文件");
    }
    content = text;
  }

  const hash = createHash(algo).update(content).digest("hex");
  writeOutput(hash, options["output"] as string | undefined);
}
