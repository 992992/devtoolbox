# 🛠️ DevToolbox CLI

> 通用开发者命令行工具箱 — 一站式解决日常开发中的各种格式转换、编解码需求。

[![npm version](https://img.shields.io/npm/v/devtoolbox-cli)](https://www.npmjs.com/package/devtoolbox-cli)
[![CI](https://github.com/user/devtoolbox/actions/workflows/ci.yml/badge.svg)](https://github.com/user/devtoolbox/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 安装

```bash
npm install -g devtoolbox-cli
```

或直接使用 `npx`（无需安装）：

```bash
npx devtoolbox-cli <command>
```

## 命令总览

| 命令 | 功能 | 示例 |
|---|---|---|
| `json2yaml` | JSON → YAML | `devtoolbox json2yaml '{"hello":"world"}'` |
| `yaml2json` | YAML → JSON | `devtoolbox yaml2json "hello: world"` |
| `base64 encode` | Base64 编码 | `devtoolbox base64 encode "hello"` |
| `base64 decode` | Base64 解码 | `devtoolbox base64 decode "aGVsbG8="` |
| `hash` | 计算哈希值 | `devtoolbox hash "hello" --algorithm sha256` |
| `timestamp` | 时间戳 ↔ 日期 | `devtoolbox timestamp 1609459200` |
| `jwt` | JWT 解码 | `devtoolbox jwt <token>` |
| `url encode` | URL 编码 | `devtoolbox url encode "hello world"` |
| `url decode` | URL 解码 | `devtoolbox url decode "hello%20world"` |
| `port` | 端口检测 | `devtoolbox port 3000` |
| `rename` | 批量重命名 | `devtoolbox rename "old-(.*)" "new-$1" *.txt` |
| `generate` | 随机字符串 | `devtoolbox generate --length 32` |

## 特性

- 🔄 **双输入模式** — 支持命令行参数和 stdin 管道
- 🎨 **彩色输出** — 清晰易读的终端输出
- 🤫 **静默模式** — `--quiet` 适合脚本集成
- 📁 **文件输出** — `--output <path>` 写入文件
- 🚀 **快速启动** — 惰性加载命令模块，`--help` 瞬时响应

## 管道集成示例

```bash
# JSON → YAML → 文件
cat config.json | devtoolbox json2yaml > config.yaml

# 获取当前时间戳
devtoolbox timestamp

# 批量哈希计算
echo "hello" | devtoolbox hash --algorithm md5

# 从环境变量解码 Base64
echo $ENCODED_SECRET | devtoolbox base64 decode
```

## 开发

```bash
git clone https://github.com/user/devtoolbox.git
cd devtoolbox
npm install
npm run dev    # 开发模式 (tsx)
npm run build  # 编译
npm test       # 运行测试
```

## 技术栈

- **TypeScript** (strict mode)
- **Commander.js** — CLI 框架
- **js-yaml** — YAML 解析
- **jose** — JWT 处理
- **Vitest** — 测试框架

## License

MIT
