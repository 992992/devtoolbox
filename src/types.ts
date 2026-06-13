/** CLI 命令处理函数的公共签名 */
export interface CommandHandler {
  (input: string, options: Record<string, unknown>): string | Promise<string>;
}

/** CLI 顶层错误，携带退出码 */
export class CliError extends Error {
  constructor(
    message: string,
    public readonly exitCode: number = 1,
  ) {
    super(message);
    this.name = "CliError";
  }
}

/** stdin 读取结果 */
export interface StdinResult {
  text: string;
  isPiped: boolean;
}

/** 输出格式选项 */
export interface OutputOptions {
  /** 静默模式：只输出原始数据，不输出装饰性文本 */
  quiet: boolean;
  /** 输出到文件而非 stdout */
  output?: string;
  /** 彩色输出（默认跟随 TTY） */
  color: boolean;
}
