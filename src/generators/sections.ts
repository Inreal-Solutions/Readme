import type { ProjectMeta } from '../types.js';
import { buildBadges } from './badges.js';

// Map keywords to emoji for auto-decoration of feature lines
const EMOJI_MAP: [RegExp, string][] = [
  [/fast|quick|speed|perf/i, '⚡'],
  [/simple|easy|zero.?config|minimal/i, '🎯'],
  [/secure|safe|auth/i, '🔒'],
  [/modern|clean|beautiful/i, '✨'],
  [/plugin|extend|hook/i, '🔌'],
  [/small|tiny|lightweight/i, '📦'],
  [/type|typescript/i, '💪'],
  [/test|coverage/i, '🧪'],
  [/doc|example/i, '📖'],
  [/cross.?platform|windows|linux|macos/i, '🖥️'],
];

function featureEmoji(text: string): string {
  for (const [re, emoji] of EMOJI_MAP) {
    if (re.test(text)) return emoji;
  }
  return '✅';
}

function projectEmoji(meta: ProjectMeta): string {
  if (meta.language === 'rust') return '🦀';
  if (meta.language === 'python') return '🐍';
  if (meta.language === 'go') return '🐹';
  if (meta.isGlobalCli) return '🚀';
  return '📦';
}

function navLinks(meta: ProjectMeta): string {
  const links: string[] = [];
  if (meta.template !== 'minimal') links.push('[Features](#-features)');
  links.push('[Installation](#-installation)');
  links.push('[Usage](#-usage)');
  if (meta.template === 'library') links.push('[API](#-api)');
  links.push('[Contributing](#-contributing)');
  return links.join(' · ');
}

export function buildHeader(meta: ProjectMeta): string {
  const emoji = projectEmoji(meta);
  const badges = buildBadges(meta);
  const nav = navLinks(meta);

  const lines = [
    '<div align="center">',
    '',
    `# ${emoji} ${meta.name}`,
    '',
    `> ${meta.description}`,
    '',
    badges,
    '',
    nav,
    '',
    '</div>',
    '',
    '---',
  ];

  return lines.join('\n');
}

export function buildFeatures(meta: ProjectMeta): string {
  const items =
    meta.features?.length
      ? meta.features.map(f => `- ${featureEmoji(f)} ${f}`)
      : ['- ✅ Feature 1', '- ✅ Feature 2', '- ✅ Feature 3'];

  return ['## ✨ Features', '', ...items].join('\n');
}

export function buildInstallation(meta: ProjectMeta): string {
  const lines: string[] = ['## 📦 Installation', ''];

  switch (meta.language) {
    case 'node':
      if (meta.isGlobalCli) {
        lines.push('```sh');
        lines.push('# npm');
        lines.push(`npm install -g ${meta.name}`);
        lines.push('');
        lines.push('# pnpm');
        lines.push(`pnpm add -g ${meta.name}`);
        lines.push('');
        lines.push('# yarn');
        lines.push(`yarn global add ${meta.name}`);
        lines.push('```');
        lines.push('');
        lines.push('> Or run directly without installing:');
        lines.push('> ```sh');
        lines.push(`> npx ${meta.binName || meta.name}`);
        lines.push('> ```');
      } else {
        lines.push('```sh');
        lines.push(`npm install ${meta.name}`);
        lines.push('');
        lines.push(`# pnpm add ${meta.name}`);
        lines.push(`# yarn add ${meta.name}`);
        lines.push('```');
      }
      break;

    case 'python':
      lines.push('```sh');
      lines.push(`pip install ${meta.name}`);
      lines.push('```');
      lines.push('');
      lines.push('> Requires Python 3.8+');
      break;

    case 'rust':
      lines.push('```sh');
      lines.push(`cargo install ${meta.name}`);
      lines.push('```');
      break;

    case 'go': {
      const importPath =
        meta.repoUrl?.replace('https://', '') ??
        `github.com/${meta.githubUser}/${meta.githubRepo}`;
      lines.push('```sh');
      lines.push(`go install ${importPath}@latest`);
      lines.push('```');
      break;
    }

    default:
      lines.push('```sh');
      lines.push('# See releases for pre-built binaries');
      lines.push('```');
  }

  return lines.join('\n');
}

export function buildUsage(meta: ProjectMeta): string {
  const lines: string[] = ['## 🚀 Usage', ''];
  const bin = meta.binName || meta.name;

  if (meta.template === 'cli' || (meta.template === 'standard' && meta.isGlobalCli)) {
    lines.push('```sh');
    lines.push(`${bin} [options] [command]`);
    lines.push('```');
    lines.push('');
    lines.push('| Option | Description |');
    lines.push('| ------ | ----------- |');
    lines.push('| `-h, --help` | Show help |');
    lines.push('| `-V, --version` | Show version |');
  } else if (meta.language === 'node') {
    lines.push('```js');
    lines.push(`import { something } from '${meta.name}';`);
    lines.push('');
    lines.push('// your usage here');
    lines.push('```');
  } else if (meta.language === 'python') {
    const mod = meta.name.replace(/-/g, '_');
    lines.push('```python');
    lines.push(`from ${mod} import something`);
    lines.push('');
    lines.push('# your usage here');
    lines.push('```');
  } else if (meta.language === 'rust') {
    const crate = meta.name.replace(/-/g, '_');
    lines.push('```rust');
    lines.push(`use ${crate}::*;`);
    lines.push('');
    lines.push('// your usage here');
    lines.push('```');
  } else if (meta.language === 'go') {
    const importPath =
      meta.repoUrl?.replace('https://', '') ??
      `github.com/${meta.githubUser}/${meta.githubRepo}`;
    lines.push('```go');
    lines.push(`import "${importPath}"`);
    lines.push('');
    lines.push('// your usage here');
    lines.push('```');
  } else {
    lines.push('```sh');
    lines.push('# usage example');
    lines.push('```');
  }

  return lines.join('\n');
}

export function buildApiDocs(_meta: ProjectMeta): string {
  return [
    '## 📖 API',
    '',
    '### `functionName(options)`',
    '',
    '| Parameter | Type | Default | Description |',
    '| --------- | ---- | ------- | ----------- |',
    '| `option1` | `string` | `""` | Description of option1 |',
    '| `option2` | `boolean` | `false` | Description of option2 |',
    '',
    '**Returns:** `Promise<Result>`',
  ].join('\n');
}

export function buildContributing(meta: ProjectMeta): string {
  const issuesUrl =
    meta.repoUrl ? `${meta.repoUrl}/issues` : null;

  const lines = [
    '## 🤝 Contributing',
    '',
    'Contributions, issues and feature requests are welcome!',
    '',
    '1. Fork the repo',
    "2. Create your branch (`git checkout -b feature/amazing-feature`)",
    "3. Commit changes (`git commit -m 'Add amazing feature'`)",
    "4. Push (`git push origin feature/amazing-feature`)",
    '5. Open a Pull Request',
  ];

  if (issuesUrl) {
    lines.push('', `See [open issues](${issuesUrl}) for a list of proposed features and known bugs.`);
  }

  return lines.join('\n');
}

export function buildLicense(meta: ProjectMeta): string {
  const year = new Date().getFullYear();
  const license = meta.license || 'MIT';
  const authorLink =
    meta.githubUser
      ? `[${meta.author || meta.githubUser}](https://github.com/${meta.githubUser})`
      : meta.author || 'Author';

  return ['## 📄 License', '', `[${license}](LICENSE) © ${year} ${authorLink}`].join('\n');
}
