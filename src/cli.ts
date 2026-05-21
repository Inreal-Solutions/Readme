#!/usr/bin/env node
import { Command } from 'commander';
import { generateCommand } from './commands/generate.js';

// Injected at build time by build.mjs via esbuild --define
declare const __CLI_VERSION__: string;

const program = new Command();

program
  .name('readme-now')
  .description('Generate a professional README in 30 seconds')
  .version(__CLI_VERSION__)
  .addHelpText(
    'after',
    `
Examples:
  $ readme-now                        interactive — detects & prompts
  $ readme-now --yes                  fully automatic, no prompts
  $ readme-now --template minimal     minimal template
  $ readme-now --template library     library / API template
  $ readme-now --output DOCS.md       write to a different file
  $ readme-now --dry-run              preview without writing`
  );

program
  .option('-t, --template <name>', 'template: standard | minimal | library | cli', 'standard')
  .option('-o, --output <file>', 'output filename', 'README.md')
  .option('-y, --yes', 'skip prompts, use auto-detected values')
  .option('--dry-run', 'print README to stdout without writing to disk')
  .action(generateCommand);

program.parse();
