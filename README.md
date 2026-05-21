<div align="center">

# 🚀 readme-now

> Generate a professional README in 30 seconds — the modern, actively-maintained replacement for readme-md-generator

[![npm version](https://img.shields.io/npm/v/readme-now?style=flat-square)](https://www.npmjs.com/package/readme-now)
[![npm downloads](https://img.shields.io/npm/dm/readme-now?style=flat-square)](https://www.npmjs.com/package/readme-now)
[![license](https://img.shields.io/npm/l/readme-now?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/node/v/readme-now?style=flat-square)](https://nodejs.org)

[Features](#-features) · [Installation](#-installation) · [Usage](#-usage) · [Templates](#-templates) · [Distribution](#-distribution)

</div>

---

## ✨ Features

- ⚡ **30-second setup** — run `readme-now`, answer 3 questions, done
- 🔍 **Smart detection** — reads `package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, and git remote automatically
- 🎨 **4 templates** — Standard · CLI Tool · Library · Minimal
- 🏷️ **Auto badges** — npm, PyPI, crates.io, license, CI, GitHub stars via shields.io
- 🖥️ **Multi-language** — Node.js, Python, Rust, Go, or generic
- 📦 **Works offline** — no API key, no network required
- 🤖 **CI-friendly** — `readme-now --yes` skips all prompts

## 📦 Installation

```sh
# npm
npm install -g readme-now

# pnpm
pnpm add -g readme-now

# yarn
yarn global add readme-now
```

> Or run without installing:
> ```sh
> npx readme-now
> ```

### Other install methods

| Method | Command |
| ------ | ------- |
| **curl (Linux/macOS)** | `curl -fsSL https://raw.githubusercontent.com/Inreal-Solutions/Readme/main/scripts/install.sh \| bash` |
| **PowerShell (Windows)** | `iwr https://raw.githubusercontent.com/Inreal-Solutions/Readme/main/scripts/install.ps1 \| iex` |
| **pip** | `pip install readme-now` _(Python wrapper, coming soon)_ |
| **brew** | `brew install Inreal-Solutions/tap/readme-now` _(coming soon)_ |
| **scoop** | `scoop install readme-now` _(coming soon)_ |

## 🚀 Usage

```sh
# Interactive (recommended)
readme-now

# Fully automatic — uses detected values, no prompts
readme-now --yes

# Pick a template up-front
readme-now --template minimal
readme-now --template library
readme-now --template cli

# Write to a different file
readme-now --output DOCS.md

# Preview without writing
readme-now --dry-run
```

### All options

| Option | Description | Default |
| ------ | ----------- | ------- |
| `-t, --template <name>` | `standard` \| `minimal` \| `library` \| `cli` | `standard` |
| `-o, --output <file>` | Output filename | `README.md` |
| `-y, --yes` | Skip prompts, use auto-detected values | — |
| `--dry-run` | Print to stdout without writing | — |
| `-V, --version` | Show version | — |
| `-h, --help` | Show help | — |

## 🎨 Templates

| Template | Sections | Best for |
| -------- | -------- | -------- |
| `standard` | Header · Features · Install · Usage · Contributing · License | Most projects |
| `cli` | Header · Features · Install · Commands table · Contributing · License | CLI tools |
| `library` | Header · Features · Install · Usage · **API reference** · Contributing · License | Libraries |
| `minimal` | Header · Install · Usage · License | Simple projects / quick draft |

## 🌍 Distribution

### npm / pnpm / yarn (Node devs)
```sh
npm install -g readme-now
```

### pip (Python devs)
```sh
pip install readme-now   # Python wrapper — downloads correct binary
```

### brew (macOS)
```sh
brew install Inreal-Solutions/tap/readme-now
```

### scoop (Windows)
```sh
scoop bucket add Inreal-Solutions https://github.com/Inreal-Solutions/scoop-bucket
scoop install readme-now
```

### curl (everyone)
```sh
curl -fsSL https://raw.githubusercontent.com/Inreal-Solutions/Readme/main/scripts/install.sh | bash
```

### Direct binary (CI/CD)
Pre-built binaries for every platform are attached to each [GitHub Release](../../releases):

| Platform | File |
| -------- | ---- |
| Linux x64 | `readme-now-linux-x64` |
| Linux arm64 | `readme-now-linux-arm64` |
| macOS x64 | `readme-now-macos-x64` |
| macOS arm64 | `readme-now-macos-arm64` |
| Windows x64 | `readme-now-win-x64.exe` |

## 🤝 Contributing

1. Fork the repo
2. Create your branch (`git checkout -b feature/amazing-feature`)
3. Install deps: `npm install`
4. Dev mode: `npm run dev`
5. Build: `npm run build`
6. Type check: `npm run typecheck`
7. Open a Pull Request

## 📄 License

[MIT](LICENSE) © 2026
