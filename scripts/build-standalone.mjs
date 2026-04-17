import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const projectRoot = process.cwd();
const nextBin = join(projectRoot, 'node_modules', 'next', 'dist', 'bin', 'next');

const child = spawn(process.execPath, [nextBin, 'build'], {
  cwd: projectRoot,
  env: { ...process.env, NEXT_OUTPUT_MODE: 'standalone' },
  stdio: 'inherit'
});

child.on('error', (error) => {
  console.error('Standalone build gagal dijalankan.', error);
  process.exit(1);
});

child.on('exit', (code) => {
  if (code !== 0) {
    process.exit(code ?? 1);
  }

  const standaloneDir = join(projectRoot, '.next', 'standalone');
  const staticDir = join(projectRoot, '.next', 'static');
  const standaloneStaticDir = join(standaloneDir, '.next', 'static');
  const publicDir = join(projectRoot, 'public');
  const standalonePublicDir = join(standaloneDir, 'public');

  if (existsSync(staticDir)) {
    mkdirSync(join(standaloneDir, '.next'), { recursive: true });
    cpSync(staticDir, standaloneStaticDir, { force: true, recursive: true });
  }

  if (existsSync(publicDir)) {
    cpSync(publicDir, standalonePublicDir, { force: true, recursive: true });
  }

  console.log('Standalone bundle siap di .next/standalone');
});
