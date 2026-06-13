import { getInput } from "../utils/stdin.js";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

interface TimestampOptions {
  args: string[];
  options: Record<string, unknown>;
}

/**
 * 格式化日期为指定格式（简化版，不依赖 dayjs）
 */
function formatDate(date: Date, format: string, timezoneOffset: string): string {
  // 解析时区偏移
  const tzMatch = timezoneOffset.match(/([+-]\d{2}):?(\d{2})/);
  const tzHours = tzMatch ? parseInt(tzMatch[1]!, 10) : 8;
  const tzMinutes = tzMatch ? parseInt(tzMatch[2]!, 10) : 0;
  const totalOffsetMs = (tzHours * 60 + tzMinutes) * 60 * 1000;

  // 创建目标时区的日期
  const localTime = new Date(date.getTime() + totalOffsetMs);

  const pad = (n: number, len = 2): string => String(n).padStart(len, "0");

  return format
    .replace("YYYY", String(localTime.getUTCFullYear()))
    .replace("MM", pad(localTime.getUTCMonth() + 1))
    .replace("DD", pad(localTime.getUTCDate()))
    .replace("HH", pad(localTime.getUTCHours()))
    .replace("mm", pad(localTime.getUTCMinutes()))
    .replace("ss", pad(localTime.getUTCSeconds()));
}

/**
 * 判断输入是否为纯数字（Unix 时间戳）
 */
function isTimestamp(s: string): boolean {
  return /^\d+$/.test(s.trim());
}

export async function handler({ args, options }: TimestampOptions): Promise<void> {
  const { text } = await getInput(args);

  if (!text) {
    // 没有输入，输出当前时间戳
    const now = Math.floor(Date.now() / 1000);
    writeOutput(String(now), options["output"] as string | undefined);
    return;
  }

  const format = (options["format"] as string) ?? "YYYY-MM-DD HH:mm:ss";
  const isMs = options["ms"] === true;
  const timezone = (options["timezone"] as string) ?? "+08:00";

  if (isTimestamp(text)) {
    // 时间戳 → 日期
    let ts = parseInt(text, 10);
    if (!isMs && text.length <= 10) {
      ts *= 1000; // 秒 → 毫秒
    }
    const date = new Date(ts);
    if (isNaN(date.getTime())) {
      throwInvalidInput("无效的时间戳");
    }
    const result = formatDate(date, format, timezone);
    writeOutput(result, options["output"] as string | undefined);
  } else {
    // 日期字符串 → 时间戳
    const date = new Date(text);
    if (isNaN(date.getTime())) {
      throwInvalidInput(`无法解析的日期字符串: ${text}`);
    }
    const ts = isMs ? date.getTime() : Math.floor(date.getTime() / 1000);
    writeOutput(String(ts), options["output"] as string | undefined);
  }
}
