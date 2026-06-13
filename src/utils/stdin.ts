import { isatty } from "node:tty";

/**
 * 检测是否有管道输入（stdin 不是 TTY）。
 */
export function hasStdin(): boolean {
  return !isatty(process.stdin.fd);
}

/**
 * 从 stdin 异步读取全部内容。
 * 如果 stdin 是 TTY（无管道），直接返回空字符串。
 */
export async function readStdin(): Promise<string> {
  if (!hasStdin()) {
    return "";
  }

  // 给 stdin 一个短暂窗口，避免永远挂起
  const chunks: Buffer[] = [];

  return new Promise<string>((resolve, reject) => {
    const timeout = setTimeout(() => {
      // 超时：清空已读取的内容返回
      resolve(Buffer.concat(chunks).toString("utf-8"));
    }, 200);

    process.stdin.on("readable", () => {
      let chunk: Buffer | null;
      while ((chunk = process.stdin.read() as Buffer | null) !== null) {
        chunks.push(chunk);
      }
    });

    process.stdin.on("end", () => {
      clearTimeout(timeout);
      resolve(Buffer.concat(chunks).toString("utf-8"));
    });

    process.stdin.on("error", (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    // 如果 stdin 已经在流动状态，先暂停再恢复以触发 readable
    process.stdin.resume();
  });
}

/**
 * 获取输入内容：优先从管道读取，否则使用命令行参数。
 */
export async function getInput(
  args: string[],
): Promise<{ text: string; isPiped: boolean }> {
  const piped = await readStdin();
  if (piped) {
    return { text: piped.trim(), isPiped: true };
  }
  return { text: args.join(" "), isPiped: false };
}
