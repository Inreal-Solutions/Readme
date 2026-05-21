import * as p from '@clack/prompts';
import chalk from 'chalk';
import { writeFile, access } from 'fs/promises';
import { resolve } from 'path';
import { detectProject } from '../detectors/index.js';
import { buildReadme } from '../generators/readme.js';
import type { ProjectMeta, Template } from '../types.js';

export interface GenerateOptions {
  template: string;
  output: string;
  yes: boolean;
  dryRun: boolean;
}

function detectedNote(meta: Partial<ProjectMeta>): string {
  const rows: [string, string][] = [];
  if (meta.language) rows.push(['Language', meta.language]);
  if (meta.name) rows.push(['Name', meta.name]);
  if (meta.description)
    rows.push(['Desc', meta.description.slice(0, 60) + (meta.description.length > 60 ? '…' : '')]);
  if (meta.version) rows.push(['Version', meta.version]);
  if (meta.license) rows.push(['License', meta.license]);
  if (meta.githubUser && meta.githubRepo)
    rows.push(['GitHub', `${meta.githubUser}/${meta.githubRepo}`]);
  if (meta.hasCi) rows.push(['CI', meta.ciPlatform || 'detected']);
  if (!rows.length) return '(nothing detected — fill in details below)';
  const pad = Math.max(...rows.map(([k]) => k.length));
  return rows.map(([k, v]) => `${k.padEnd(pad)}  ${chalk.cyan(v)}`).join('\n');
}

export async function generateCommand(options: GenerateOptions): Promise<void> {
  console.log();
  p.intro(chalk.bold.cyan('readme-now') + chalk.dim(' · professional README in 30 seconds'));

  const spinner = p.spinner();
  spinner.start('Detecting project…');
  const detected = await detectProject(process.cwd());
  spinner.stop('Project detected');

  let meta: Partial<ProjectMeta> = {
    features: [],
    defaultBranch: 'main',
    isGlobalCli: false,
    binName: '',
    hasCi: false,
    ciPlatform: '',
    hasTests: false,
    githubUser: '',
    githubRepo: '',
    repoUrl: '',
    homepage: '',
    ...detected,
    template: options.template as Template,
    outputFile: options.output,
  };

  if (options.yes) {
    meta.name = meta.name || 'my-project';
    meta.description = meta.description || 'A project description.';
    meta.license = meta.license || 'MIT';
  } else {
    p.note(detectedNote(detected), 'Auto-detected');

    const answers = await p.group(
      {
        name: () =>
          p.text({
            message: 'Project name',
            initialValue: meta.name ?? '',
            validate: (v) => (!v.trim() ? 'Required' : undefined),
          }),

        description: () =>
          p.text({
            message: 'Short description  (one line)',
            initialValue: meta.description ?? '',
            validate: (v) => (!v.trim() ? 'Required' : undefined),
          }),

        features: () =>
          p.text({
            message: 'Key features  (comma-separated, or press Enter to skip)',
            placeholder: 'Fast, Zero config, TypeScript support',
          }),

        template: () =>
          p.select<{ value: Template; label: string; hint: string }[], Template>({
            message: 'Template',
            initialValue: (options.template as Template) ?? 'standard',
            options: [
              { value: 'standard', label: 'Standard', hint: 'features · install · usage · contributing' },
              { value: 'cli', label: 'CLI Tool', hint: 'commands & flags table' },
              { value: 'library', label: 'Library', hint: 'includes API reference section' },
              { value: 'minimal', label: 'Minimal', hint: 'install + usage only' },
            ],
          }),
      },
      {
        onCancel: () => {
          p.cancel('Cancelled.');
          process.exit(0);
        },
      }
    );

    meta = {
      ...meta,
      name: answers.name as string,
      description: answers.description as string,
      features: answers.features
        ? String(answers.features)
            .split(',')
            .map((f) => f.trim())
            .filter(Boolean)
        : [],
      template: answers.template,
    };
  }

  const readme = buildReadme(meta as ProjectMeta);

  if (options.dryRun) {
    console.log('\n' + chalk.dim('─'.repeat(60)));
    console.log(readme);
    console.log(chalk.dim('─'.repeat(60)) + '\n');
    p.outro(chalk.yellow('Dry run — no file written.'));
    return;
  }

  const outputPath = resolve(process.cwd(), options.output);

  // Confirm overwrite if file exists and not --yes
  if (!options.yes) {
    try {
      await access(outputPath);
      const overwrite = await p.confirm({
        message: `${options.output} already exists. Overwrite?`,
        initialValue: false,
      });
      if (p.isCancel(overwrite) || !overwrite) {
        p.cancel('Aborted.');
        process.exit(0);
      }
    } catch {
      // file doesn't exist — proceed
    }
  }

  await writeFile(outputPath, readme, 'utf-8');

  p.outro(
    chalk.green(`✓ ${options.output} written`) +
      (meta.repoUrl ? chalk.dim(`\n  View: ${meta.repoUrl}#readme`) : '')
  );
}
