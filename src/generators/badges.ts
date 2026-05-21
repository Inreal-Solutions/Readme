import type { ProjectMeta } from '../types.js';

const S = 'flat-square';

function badge(label: string, imgUrl: string, linkUrl: string): string {
  return `[![${label}](${imgUrl})](${linkUrl})`;
}

export function buildBadges(meta: ProjectMeta): string {
  const badges: string[] = [];
  const name = meta.name;
  const enc = encodeURIComponent(name);

  if (meta.language === 'node') {
    badges.push(
      badge(
        'npm version',
        `https://img.shields.io/npm/v/${enc}?style=${S}`,
        `https://www.npmjs.com/package/${name}`
      )
    );
    badges.push(
      badge(
        'npm downloads',
        `https://img.shields.io/npm/dm/${enc}?style=${S}`,
        `https://www.npmjs.com/package/${name}`
      )
    );
    if (meta.license) {
      badges.push(
        badge(
          'license',
          `https://img.shields.io/npm/l/${enc}?style=${S}`,
          'LICENSE'
        )
      );
    }
  } else if (meta.language === 'python') {
    badges.push(
      badge(
        'PyPI',
        `https://img.shields.io/pypi/v/${enc}?style=${S}`,
        `https://pypi.org/project/${name}/`
      )
    );
    badges.push(
      badge(
        'Python',
        `https://img.shields.io/pypi/pyversions/${enc}?style=${S}`,
        `https://pypi.org/project/${name}/`
      )
    );
    if (meta.license) {
      const color = /mit/i.test(meta.license) ? 'green' : 'blue';
      badges.push(
        badge(
          'license',
          `https://img.shields.io/badge/license-${encodeURIComponent(meta.license)}-${color}?style=${S}`,
          'LICENSE'
        )
      );
    }
  } else if (meta.language === 'rust') {
    badges.push(
      badge(
        'Crates.io',
        `https://img.shields.io/crates/v/${enc}?style=${S}`,
        `https://crates.io/crates/${name}`
      )
    );
    badges.push(
      badge(
        'docs.rs',
        `https://img.shields.io/docsrs/${enc}?style=${S}`,
        `https://docs.rs/${name}`
      )
    );
    if (meta.license) {
      badges.push(
        badge(
          'license',
          `https://img.shields.io/crates/l/${enc}?style=${S}`,
          'LICENSE'
        )
      );
    }
  } else {
    // Generic license badge
    if (meta.license) {
      const color = /mit/i.test(meta.license) ? 'green' : 'blue';
      badges.push(
        badge(
          'license',
          `https://img.shields.io/badge/license-${encodeURIComponent(meta.license)}-${color}?style=${S}`,
          'LICENSE'
        )
      );
    }
  }

  // CI badge
  if (meta.hasCi && meta.githubUser && meta.githubRepo) {
    if (meta.ciPlatform === 'github-actions') {
      badges.push(
        `[![CI](https://github.com/${meta.githubUser}/${meta.githubRepo}/actions/workflows/ci.yml/badge.svg)](https://github.com/${meta.githubUser}/${meta.githubRepo}/actions)`
      );
    } else if (meta.ciPlatform === 'travis') {
      badges.push(
        badge(
          'Build Status',
          `https://img.shields.io/travis/com/${meta.githubUser}/${meta.githubRepo}?style=${S}`,
          `https://app.travis-ci.com/${meta.githubUser}/${meta.githubRepo}`
        )
      );
    }
  }

  // GitHub stars (only if we have a repo)
  if (meta.githubUser && meta.githubRepo) {
    badges.push(
      badge(
        'GitHub stars',
        `https://img.shields.io/github/stars/${meta.githubUser}/${meta.githubRepo}?style=${S}`,
        `https://github.com/${meta.githubUser}/${meta.githubRepo}/stargazers`
      )
    );
  }

  return badges.join('\n');
}
