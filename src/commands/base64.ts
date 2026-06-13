import { getInput } from "../utils/stdin.js";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

interface Base64Options {
  mode: "encode" | "decode";
  args: string[];
  options: Record<string, unknown>;
}

export async function handler({ args, options, mode }: Base64Options): Promise<void> {
  const { text } = await getInput(args);

  if (!text) {
    throwInvalidInput("请提供要编解码的输入");
  }

  const urlsafe = options["urlsafe"] === true;

  try {
    if (mode === "encode") {
      const encoded = urlsafe
        ? Buffer.from(text).toString("base64url")
        : Buffer.from(text).toString("base64");
      writeOutput(encoded, options["output"] as string | undefined);
    } else {
      if (urlsafe) {
        // base64url → 标准 base64
        let base64 = text.replace(/-/g, "+").replace(/_/g, "/");
        while (base64.length % 4) base64 += "=";
        writeOutput(Buffer.from(base64, "base64").toString("utf-8"), options["output"] as string | undefined);
      } else {
        writeOutput(Buffer.from(text, "base64").toString("utf-8"), options["output"] as string | undefined);
      }
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throwInvalidInput(`${mode === "decode" ? "解码" : "编码"}失败: ${message}`);
  }
}
