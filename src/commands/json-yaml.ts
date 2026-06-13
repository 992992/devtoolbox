import { readFileSync } from "node:fs";
import yaml from "js-yaml";
import { getInput } from "../utils/stdin.js";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

interface JsonYamlOptions {
  mode: "json2yaml" | "yaml2json";
  args: string[];
  options: Record<string, unknown>;
}

export async function handler({ args, options, mode }: JsonYamlOptions): Promise<void> {
  const { text, isPiped } = await getInput(args);

  if (!text && !isPiped) {
    throwInvalidInput(`请提供${mode === "json2yaml" ? "JSON" : "YAML"}输入（参数或管道）`);
  }

  let input = text;

  // 如果输入看起来像文件路径，尝试读取
  if (!isPiped && text) {
    try {
      input = readFileSync(text, "utf-8");
    } catch {
      // 不是文件路径，当作原始内容处理
    }
  }

  try {
    if (mode === "json2yaml") {
      const jsonObj = JSON.parse(input);
      const indent = Number(options["indent"] ?? 2);
      const result = yaml.dump(jsonObj, { indent, noRefs: true, lineWidth: -1 });
      writeOutput(result, options["output"] as string | undefined);
    } else {
      const yamlObj = yaml.load(input, { schema: yaml.DEFAULT_SCHEMA });
      const pretty = options["pretty"] ?? false;
      const result = JSON.stringify(yamlObj, null, pretty ? 2 : 0);
      writeOutput(result, options["output"] as string | undefined);
    }
  } catch (err) {
    const label = mode === "json2yaml" ? "JSON" : "YAML";
    const message = err instanceof Error ? err.message : String(err);
    throwInvalidInput(`无效的${label}输入: ${message}`);
  }
}
