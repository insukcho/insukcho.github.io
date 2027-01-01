import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../..');
const SITE_FILES = ['_config.yml', '_layouts', 'blog', 'images', 'index.html', 'javascripts', 'stylesheets'];
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

export type Site = {
  url: string;
  /** 소유자가 blog/에 파일을 추가하고 배포한 상황을 재현한다 */
  publish(posts: Record<string, string>): void;
  close(): void;
};

/** 저장소의 사이트를 임시 폴더에 복사하고 주어진 글만 넣어 Jekyll로 빌드해 띄운다. 실제 글은 쓰지 않는다. */
export async function startSite(posts: Record<string, string> = {}): Promise<Site> {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'us-1-1-'));
  const src = path.join(tmp, 'src');
  const out = path.join(tmp, 'out');
  for (const name of SITE_FILES) {
    fs.cpSync(path.join(ROOT, name), path.join(src, name), {
      recursive: true,
      filter: (file) => !(name === 'blog' && file.toLowerCase().endsWith('.md')),
    });
  }

  const publish = (files: Record<string, string>) => {
    for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(src, 'blog', name), body);
    execFileSync(
      'bundle',
      ['exec', 'jekyll', 'build', '-d', out, '--config', `_config.yml,${path.join(__dirname, 'ghpages.yml')}`],
      { cwd: src, env: { ...process.env, BUNDLE_GEMFILE: path.join(ROOT, 'Gemfile'), LANG: 'en_US.UTF-8' }, stdio: 'pipe' },
    );
  };
  publish(posts);

  const server = http.createServer((req, res) => {
    let file = path.join(out, decodeURIComponent(new URL(req.url!, 'http://localhost').pathname));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) return void res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    publish,
    close() {
      server.close();
      server.closeAllConnections();
      fs.rmSync(tmp, { recursive: true, force: true });
    },
  };
}
