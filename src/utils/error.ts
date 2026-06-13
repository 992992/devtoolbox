import { CliError } from "../types.js";

/**
 * 抛出标准化 CLI 错误（exit code 1）
 */
export function throwError(message: string, exitCode = 1): never {
  throw new CliError(message, exitCode);
}

/**
 * 抛出"输入无效"错误（exit code 2）
 */
export function throwInvalidInput(message: string): never {
  throw new CliError(message, 2);
}
