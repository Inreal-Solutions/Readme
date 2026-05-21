import { readFile, access } from 'fs/promises';
import { execSync } from 'child_process';
import { join } from 'path';
import { parse as parseToml } from 'smol-toml';
import type { ProjectMeta } from '../types.js';

async function readJson(filePath: string): Promise<Record<string, any> | null> {
  try {
    return JSON.parse(await readFile(filePath, 'utf-8'));
  } catch {
    return null;
  }
}

async function readText(filePath: string): Promise<string | null> {
  try {
    return await readFile(filePath, 'utf-8');
  } catch {
    return null;
  }
}

function git(cmd: string, cwd: string): string | null {
  try {
    return execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function parseGithubUrl(url: string): { user: string; repo: string } | null {
  const m = url.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?$/);
  return m ? { user: m[1], repo: m[2] } : null;
}

export async function detectProject(cwd: string): Promise<Partial<ProjectMeta>> {
  const meta: Partial<ProjectMeta> = {};

  // ── Node.js ──────────────────────────────────────────────────────────────
  const pkg = await readJson(join(cwd, 'package.json'));
  if (pkg) {
    meta.language = 'node';
    meta.name = pkg['name'] ?? '';
    meta.description = pkg['description'] ?? '';
    meta.version = pkg['version'] ?? '1.0.0';
    meta.license = pkg['license'] ?? '';
    meta.homepage = pkg['homepage'] ?? '';
    const author = pkg['author'];
    meta.author = typeof author === 'string' ? author : (author?.name ?? '');
    meta.isGlobalCli = !!pkg['bin'];
    const bin = pkg['bin'];
    meta.binName =
      typeof bin === 'string'
        ? pkg['name']
        : Object.keys(bin ?? {})[0] ?? pkg['name'] ?? '';
    const testScript: string = pkg['scripts']?.['test'] ?? '';
    meta.hasTests = !!testScript && !/no test specified/i.test(testScript);
  }

  // ── Python ───────────────────────────────────────────────────────────────
  if (!meta.language) {
    const pyproject = await readText(join(cwd, 'pyproject.toml'));
    if (pyproject) {
      try {
        const toml = parseToml(pyproject) as Record<string, any>;
        meta.language = 'python';
        const proj = toml['project'] ?? (toml['tool'] as any)?.['poetry'] ?? {};
        meta.name = proj['name'] ?? '';
        meta.description = proj['description'] ?? '';
        meta.version = proj['version'] ?? '0.1.0';
        const lic = proj['license'];
        meta.license = typeof lic === 'string' ? lic : (lic?.text ?? '');
        const authors: any[] = proj['authors'] ?? [];
        meta.author =
          typeof authors[0] === 'string' ? authors[0] : (authors[0]?.name ?? '');
      } catch { /* malformed toml */ }
    }

    // fallback: setup.cfg / setup.py name only
    if (!meta.language) {
      const setupCfg = await readText(join(cwd, 'setup.cfg'));
      if (setupCfg) {
        meta.language = 'python';
        const nameMatch = setupCfg.match(/^name\s*=\s*(.+)$/m);
        if (nameMatch) meta.name = nameMatch[1].trim();
      }
    }
  }

  // ── Rust ─────────────────────────────────────────────────────────────────
  if (!meta.language) {
    const cargoText = await readText(join(cwd, 'Cargo.toml'));
    if (cargoText) {
      try {
        const toml = parseToml(cargoText) as Record<string, any>;
        meta.language = 'rust';
        const p = toml['package'] ?? {};
        meta.name = p['name'] ?? '';
        meta.description = p['description'] ?? '';
        meta.version = p['version'] ?? '0.1.0';
        meta.license = p['license'] ?? '';
        const authors: string[] = p['authors'] ?? [];
        meta.author = authors[0] ?? '';
        const bins: any[] = toml['bin'] ?? [];
        meta.isGlobalCli = bins.length > 0;
        meta.binName = bins[0]?.name ?? meta.name;
      } catch { /* malformed toml */ }
    }
  }

  // ── Go ───────────────────────────────────────────────────────────────────
  if (!meta.language) {
    const goMod = await readText(join(cwd, 'go.mod'));
    if (goMod) {
      meta.language = 'go';
      const modMatch = goMod.match(/^module\s+(.+)$/m);
      if (modMatch) {
        const modulePath = modMatch[1].trim();
        meta.name = modulePath.split('/').pop() ?? modulePath;
        if (modulePath.startsWith('github.com/')) {
          const ghMatch = modulePath.match(/github\.com\/([^/]+)\/([^/]+)/);
          if (ghMatch) {
            meta.githubUser = ghMatch[1];
            meta.githubRepo = ghMatch[2];
            meta.repoUrl = `https://github.com/${ghMatch[1]}/${ghMatch[2]}`;
          }
        }
      }
    }
  }

  if (!meta.language) meta.language = 'other';

  // ── Git info ─────────────────────────────────────────────────────────────
  const remoteUrl = git('git remote get-url origin', cwd);
  if (remoteUrl) {
    const gh = parseGithubUrl(remoteUrl);
    if (gh) {
      meta.githubUser = meta.githubUser ?? gh.user;
      meta.githubRepo = meta.githubRepo ?? gh.repo;
      meta.repoUrl = meta.repoUrl ?? `https://github.com/${gh.user}/${gh.repo}`;
    }
  }
  meta.defaultBranch = git('git symbolic-ref --short HEAD', cwd) ?? 'main';
  if (!meta.author) {
    meta.author = git('git config user.name', cwd) ?? '';
  }

  // ── CI detection ─────────────────────────────────────────────────────────
  meta.hasCi = false;
  meta.ciPlatform = '';
  try {
    await access(join(cwd, '.github/workflows'));
    meta.hasCi = true;
    meta.ciPlatform = 'github-actions';
  } catch {
    for (const [file, platform] of [
      ['.travis.yml', 'travis'],
      ['.circleci/config.yml', 'circleci'],
      ['.gitlab-ci.yml', 'gitlab-ci'],
    ] as const) {
      if (await readText(join(cwd, file))) {
        meta.hasCi = true;
        meta.ciPlatform = platform as any;
        break;
      }
    }
  }

  return meta;
}
