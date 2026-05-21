export type Language = 'node' | 'python' | 'rust' | 'go' | 'other';
export type Template = 'standard' | 'minimal' | 'library' | 'cli';
export type CiPlatform = 'github-actions' | 'travis' | 'circleci' | 'gitlab-ci';

export interface ProjectMeta {
  name: string;
  description: string;
  version: string;
  license: string;
  author: string;
  homepage: string;

  // Git / GitHub
  githubUser: string;
  githubRepo: string;
  repoUrl: string;
  defaultBranch: string;

  // Language
  language: Language;

  // Content
  features: string[];
  template: Template;

  // Node specific
  isGlobalCli: boolean;
  binName: string;

  // CI/CD
  hasCi: boolean;
  ciPlatform: CiPlatform | '';
  hasTests: boolean;

  // Output
  outputFile: string;
}
