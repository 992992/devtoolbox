import { getInput } from "../utils/stdin.js";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

interface UrlOptions {
  mode: "encode" | "decode";
  args: string[];
  options: Record<string, unknown>;
}

export async function handler({ args, options, mode }: UrlOptions): Promise<void> {
  const { text } = await getInput(args);

  if (!text) {
    throwInvalidInput("请提供要编解码的字符串");
  }

  const useComponent = options["component"] === true;

  try {
    if (mode === "encode") {
      const encoded = useComponent
        ? encodeURIComponent(text)
        : encodeURI(text);
      writeOutput(encoded, options["output"] as string | undefined);
    } else {
      const decoded = useComponent
        ? decodeURIComponent(text)
        : decodeURI(text);
      writeOutput(decoded, options["output"] as string | undefined);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throwInvalidInput(`${mode === "decode" ? "URL 解码" : "URL 编码"}失败: ${message}`);
  }
}
