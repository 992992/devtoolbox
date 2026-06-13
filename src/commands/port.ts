import { createServer } from "node:net";
import { execSync } from "node:child_process";
import { platform } from "node:os";
import { getInput } from "../utils/stdin.js";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

interface PortOptions {
  args: string[];
  options: Record<string, unknown>;
}

/**
 * 检查端口是否可用
 */
function checkPort(port: number): Promise<{ available: boolean; pid?: string }> {
  return new Promise((resolve) => {
    const server = createServer();
    server.once("error", () => {
      resolve({ available: false });
    });
    server.once("listening", () => {
      server.close();
      resolve({ available: true });
    });
    server.listen(port, "127.0.0.1");
  });
}

/**
 * 查找占用指定端口的进程信息（跨平台）
 */
function findProcess(port: number): string | null {
  try {
    const os = platform();
    if (os === "win32") {
      const result = execSync(`netstat -ano | findstr :${port}`, {
        encoding: "utf-8",
        timeout: 5000,
      });
      return result.trim() || null;
    } else {
      // macOS / Linux
      try {
        const result = execSync(`lsof -i :${port} -t -sTCP:LISTEN`, {
          encoding: "utf-8",
          timeout: 5000,
        });
        return result.trim() || null;
      } catch {
        // lsof 不可用，尝试 ss
        const result = execSync(`ss -tlnp 'sport = :${port}'`, {
          encoding: "utf-8",
          timeout: 5000,
        });
        return result.trim() || null;
      }
    }
  } catch {
    return null;
  }
}

export async function handler({ args, options }: PortOptions): Promise<void> {
  const { text } = await getInput(args);
  const port = parseInt(text, 10);

  if (isNaN(port) || port < 1 || port > 65535) {
    throwInvalidInput(`无效的端口号: ${text}（范围: 1-65535）`);
  }

  const { available } = await checkPort(port);

  if (available) {
    writeOutput(`端口 ${port} 可用 ✓`, options["output"] as string | undefined);
  } else {
    let result = `端口 ${port} 已被占用 ✗`;
    if (options["kill"] === true) {
      const procInfo = findProcess(port);
      if (procInfo) {
        result += `\n进程信息:\n${procInfo}`;
      } else {
        result += "\n无法获取进程信息";
      }
    }
    writeOutput(result, options["output"] as string | undefined);
  }
}
