import type { ProjectMeta } from '../types.js';
import {
  buildHeader,
  buildFeatures,
  buildInstallation,
  buildUsage,
  buildApiDocs,
  buildContributing,
  buildLicense,
} from './sections.js';

export function buildReadme(meta: ProjectMeta): string {
  const sections: string[] = [buildHeader(meta)];

  switch (meta.template) {
    case 'minimal':
      sections.push(buildInstallation(meta));
      sections.push(buildUsage(meta));
      sections.push(buildLicense(meta));
      break;

    case 'library':
      sections.push(buildFeatures(meta));
      sections.push(buildInstallation(meta));
      sections.push(buildUsage(meta));
      sections.push(buildApiDocs(meta));
      sections.push(buildContributing(meta));
      sections.push(buildLicense(meta));
      break;

    case 'cli':
    case 'standard':
    default:
      sections.push(buildFeatures(meta));
      sections.push(buildInstallation(meta));
      sections.push(buildUsage(meta));
      sections.push(buildContributing(meta));
      sections.push(buildLicense(meta));
      break;
  }

  return sections.join('\n\n') + '\n';
}
