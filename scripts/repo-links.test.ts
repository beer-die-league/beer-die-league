import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ROOT = new URL('..', import.meta.url);

// The repo moved from a personal account to this organization.
const OWNER = 'beer-die-league';

// Tracked text files only: git ls-files never lists ignored ones like .env, and the
// guardrails' secret paths are skipped even if one were ever tracked.
const SKIP = /(^|\/)(\.env[^/]*|secrets\/.*|[^/]+\.(pem|key|png|jpe?g|gif|ico|ttf|otf|woff2?))$/;

function trackedTextFiles(): string[] {
  const out = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
  return out.split('\0').filter((file) => file && !SKIP.test(file));
}

// https://github.com/<owner>/beer-die-league and git@github.com:<owner>/beer-die-league,
// but not sibling repos such as beer-die-league-site.
const REPO_URL = /github\.com[/:]([\w.-]+)\/beer-die-league(?![\w-])/g;

describe('links to this repo', () => {
  it('name the organization as owner', () => {
    const wrong: string[] = [];
    for (const file of trackedTextFiles()) {
      for (const match of readFileSync(new URL(file, ROOT), 'utf8').matchAll(REPO_URL)) {
        if (match[1] !== OWNER) wrong.push(`${file}: ${match[0]}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
