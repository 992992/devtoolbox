import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

const BIN = "npx tsx src/index.ts";

describe("DevToolbox CLI", () => {
  it("shows version", () => {
    const result = execSync(`${BIN} --version`, { encoding: "utf-8" });
    expect(result.trim()).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("shows help", () => {
    const result = execSync(`${BIN} --help`, { encoding: "utf-8" });
    expect(result).toContain("devtoolbox");
    expect(result).toContain("json2yaml");
    expect(result).toContain("base64");
    expect(result).toContain("hash");
    expect(result).toContain("timestamp");
    expect(result).toContain("jwt");
    expect(result).toContain("url");
    expect(result).toContain("port");
    expect(result).toContain("rename");
    expect(result).toContain("generate");
  });
});

describe("json2yaml", () => {
  it("converts JSON to YAML from argument", () => {
    const result = execSync(`${BIN} json2yaml "{\\"hello\\":\\"world\\"}"`, {
      encoding: "utf-8",
    });
    expect(result).toContain("hello: world");
  });

  it("converts JSON to YAML from pipe", () => {
    // 使用 node -e 生成 JSON 以避免跨平台引号问题
    const result = execSync(
      `node -e "process.stdout.write(JSON.stringify({foo:'bar'}))" | ${BIN} json2yaml`,
      { encoding: "utf-8", shell: true },
    );
    expect(result).toContain("foo: bar");
  });

  it("errors on invalid JSON", () => {
    expect(() => {
      execSync(`${BIN} json2yaml "not json"`, { encoding: "utf-8" });
    }).toThrow();
  });
});

describe("yaml2json", () => {
  it("converts YAML to JSON from argument", () => {
    const result = execSync(`${BIN} yaml2json "hello: world"`, {
      encoding: "utf-8",
    });
    expect(result).toContain('"hello"');
    expect(result).toContain('"world"');
  });

  it("converts YAML to JSON with pretty print", () => {
    const result = execSync(`${BIN} yaml2json "hello: world" --pretty`, {
      encoding: "utf-8",
    });
    expect(result).toContain("\n");
  });
});

describe("base64", () => {
  it("encodes string to base64", () => {
    const result = execSync(`${BIN} base64 encode "hello"`, {
      encoding: "utf-8",
    });
    expect(result.trim()).toBe("aGVsbG8=");
  });

  it("decodes base64 to string", () => {
    const result = execSync(`${BIN} base64 decode "aGVsbG8="`, {
      encoding: "utf-8",
    });
    expect(result.trim()).toBe("hello");
  });

  it("encodes with urlsafe", () => {
    const result = execSync(
      `${BIN} base64 encode "test?test" --urlsafe`,
      { encoding: "utf-8" },
    );
    expect(result.trim()).not.toContain("+");
    expect(result.trim()).not.toContain("/");
  });
});

describe("hash", () => {
  it("computes sha256 hash", () => {
    const result = execSync(`${BIN} hash "hello"`, { encoding: "utf-8" });
    expect(result.trim()).toBe(
      "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
    );
  });

  it("computes md5 hash", () => {
    const result = execSync(`${BIN} hash "hello" --algorithm md5`, {
      encoding: "utf-8",
    });
    expect(result.trim()).toBe("5d41402abc4b2a76b9719d911017c592");
  });

  it("errors on invalid algorithm", () => {
    expect(() => {
      execSync(`${BIN} hash "hello" --algorithm xxx`, { encoding: "utf-8" });
    }).toThrow();
  });
});

describe("timestamp", () => {
  it("shows current timestamp when no input", () => {
    const result = execSync(`${BIN} timestamp`, { encoding: "utf-8" });
    expect(result.trim()).toMatch(/^\d{10}$/);
  });

  it("converts timestamp to date", () => {
    const result = execSync(`${BIN} timestamp 1609459200`, {
      encoding: "utf-8",
    });
    expect(result).toContain("2021");
    expect(result).toContain("01");
    expect(result).toContain("01");
  });

  it("converts date string to timestamp", () => {
    const result = execSync(`${BIN} timestamp "2021-01-01"`, {
      encoding: "utf-8",
    });
    expect(result.trim()).toMatch(/^\d+$/);
  });
});

describe("jwt", () => {
  it("decodes JWT header and payload", () => {
    const token =
      "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNFlPTrEHRDsnxZW_0Fe73rD7vF8AORra5JivwE";
    const result = execSync(`${BIN} jwt "${token}"`, { encoding: "utf-8" });
    const parsed = JSON.parse(result);
    expect(parsed.header.alg).toBe("HS256");
    expect(parsed.payload.sub).toBe("1234567890");
  });
});

describe("url", () => {
  it("encodes URL", () => {
    const result = execSync(`${BIN} url encode "hello world"`, {
      encoding: "utf-8",
    });
    expect(result.trim()).toBe("hello%20world");
  });

  it("decodes URL", () => {
    const result = execSync(`${BIN} url decode "hello%20world"`, {
      encoding: "utf-8",
    });
    expect(result.trim()).toBe("hello world");
  });

  it("uses component mode", () => {
    const result = execSync(
      `${BIN} url encode "hello world&foo=bar" --component`,
      { encoding: "utf-8" },
    );
    expect(result).toContain("%26");
  });
});

describe("generate", () => {
  it("generates random string with default length", () => {
    const result = execSync(`${BIN} generate`, { encoding: "utf-8" });
    expect(result.trim()).toHaveLength(32);
  });

  it("generates multiple strings", () => {
    const result = execSync(`${BIN} generate --count 3`, {
      encoding: "utf-8",
    });
    expect(result.trim().split("\n")).toHaveLength(3);
  });

  it("generates with custom length", () => {
    const result = execSync(`${BIN} generate --length 16`, {
      encoding: "utf-8",
    });
    expect(result.trim()).toHaveLength(16);
  });
});
