import { getInput } from "../utils/stdin.js";
import { writeOutput } from "../utils/output.js";
import { throwInvalidInput } from "../utils/error.js";

interface JwtOptions {
  args: string[];
  options: Record<string, unknown>;
}

/**
 * 解码 JWT payload（不验证签名）
 */
function decodeJwt(token: string): { header: unknown; payload: unknown } {
  const parts = token.split(".");
  if (parts.length < 2) {
    throwInvalidInput("无效的 JWT 格式（应该包含 header.payload.signature 三部分）");
  }

  const decodeBase64Url = (str: string): string => {
    // base64url → base64
    let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    return Buffer.from(base64, "base64").toString("utf-8");
  };

  try {
    const header = JSON.parse(decodeBase64Url(parts[0]!));
    const payload = JSON.parse(decodeBase64Url(parts[1]!));
    return { header, payload };
  } catch {
    throwInvalidInput("无法解码 JWT 内容，请检查 token 是否完整");
  }
}

export async function handler({ args, options }: JwtOptions): Promise<void> {
  const { text } = await getInput(args);

  if (!text) {
    throwInvalidInput("请提供 JWT token 字符串");
  }

  // 去除可能的引号和首尾空白
  const token = text.replace(/^["']|["']$/g, "").trim();

  // 如果提供了 --verify，进行 HMAC 验证
  if (options["verify"]) {
    const secret = options["verify"] as string;
    const parts = token.split(".");
    if (parts.length !== 3) {
      throwInvalidInput("无效的 JWT 格式，无法验证");
    }

    const { subtle } = globalThis.crypto as unknown as {
      subtle: {
        importKey: (
          format: string,
          keyData: BufferSource,
          algorithm: HmacImportParams,
          extractable: boolean,
          keyUsages: string[],
        ) => Promise<CryptoKey>;
        sign: (algorithm: string, key: CryptoKey, data: BufferSource) => Promise<ArrayBuffer>;
      };
    };

    try {
      const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
      const keyData = new TextEncoder().encode(secret);

      const key = await subtle.importKey(
        "raw",
        keyData,
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );

      const sig = await subtle.sign("HMAC", key, data);
      const expectedSig = Buffer.from(sig)
        .toString("base64url")
        .replace(/=+$/, "");

      const actualSig = parts[2]!.replace(/=+$/, "");

      const { header, payload } = decodeJwt(token);
      const result = {
        header,
        payload,
        signature_valid: expectedSig === actualSig,
      };

      writeOutput(JSON.stringify(result, null, 2), options["output"] as string | undefined);
      return;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throwInvalidInput(`JWT 验证失败: ${message}`);
    }
  }

  // 仅解码
  const { header, payload } = decodeJwt(token);
  const result = { header, payload };
  writeOutput(JSON.stringify(result, null, 2), options["output"] as string | undefined);
}
