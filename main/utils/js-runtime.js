/**
 * Locate a JavaScript runtime for yt-dlp YouTube extraction.
 * GUI Electron apps on macOS often inherit a PATH that excludes Homebrew,
 * so Deno can be installed and still be invisible to the bundled yt-dlp.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const DENO_BINARY = process.platform === 'win32' ? 'deno.exe' : 'deno';
const NODE_BINARY = process.platform === 'win32' ? 'node.exe' : 'node';

/**
 * Directories commonly missing from a packaged macOS/Linux GUI PATH.
 * @returns {string[]}
 */
function getWellKnownRuntimeDirs() {
  const home = os.homedir();
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
    return [
      path.join(home, '.deno', 'bin'),
      path.join(localAppData, 'deno'),
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs'),
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Deno'),
    ];
  }

  return [
    '/opt/homebrew/bin',
    '/usr/local/bin',
    path.join(home, '.deno', 'bin'),
    path.join(home, '.local', 'bin'),
  ];
}

/**
 * Unique PATH entries from the current environment plus well-known install dirs.
 * @returns {string[]}
 */
function getRuntimeSearchDirs() {
  const pathDirs = (process.env.PATH || '')
    .split(path.delimiter)
    .map((dir) => dir.trim())
    .filter(Boolean);
  return [...new Set([...getWellKnownRuntimeDirs(), ...pathDirs])];
}

/**
 * Find the first existing executable among candidate directories.
 * @param {string} binaryName
 * @returns {string|null}
 */
function findBinary(binaryName) {
  for (const dir of getRuntimeSearchDirs()) {
    const candidate = path.join(dir, binaryName);
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    } catch {
      // Skip unreadable locations
    }
  }
  return null;
}

/**
 * Locate Deno, then Node, for yt-dlp EJS challenge solving.
 * @returns {{ runtime: string, path: string }|null}
 */
function findJsRuntime() {
  const denoPath = findBinary(DENO_BINARY);
  if (denoPath) {
    return { runtime: 'deno', path: denoPath };
  }

  const nodePath = findBinary(NODE_BINARY);
  if (nodePath) {
    return { runtime: 'node', path: nodePath };
  }

  return null;
}

/**
 * yt-dlp args that point at a JS runtime by absolute path.
 * @returns {string[]}
 */
function getYtDlpRuntimeArgs() {
  const found = findJsRuntime();
  if (!found) {
    return [];
  }
  return ['--js-runtimes', `${found.runtime}:${found.path}`];
}

/**
 * Environment for yt-dlp with Homebrew and Deno dirs on PATH.
 * @returns {NodeJS.ProcessEnv}
 */
function getYtDlpSpawnEnv() {
  const extraDirs = getWellKnownRuntimeDirs();
  const currentDirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const uniqueDirs = [...new Set([...extraDirs, ...currentDirs])];
  return {
    ...process.env,
    PATH: uniqueDirs.join(path.delimiter),
  };
}

/**
 * Spawn yt-dlp with JS runtime discovery applied.
 * @param {string} ytDlpPath
 * @param {string[]} args
 * @param {Object} [options]
 * @returns {import('child_process').ChildProcess}
 */
function spawnYtDlp(ytDlpPath, args, options = {}) {
  if (typeof ytDlpPath !== 'string' || ytDlpPath.trim() === '') {
    throw new Error('yt-dlp path is required');
  }
  if (!Array.isArray(args) || args.some((arg) => typeof arg !== 'string')) {
    throw new Error('yt-dlp arguments must be strings');
  }

  const binaryName = path.basename(ytDlpPath);
  if (binaryName !== 'yt-dlp' && binaryName !== 'yt-dlp.exe') {
    throw new Error('Refusing to spawn a binary that is not yt-dlp');
  }

  return spawn(ytDlpPath, [...getYtDlpRuntimeArgs(), ...args], {
    ...options,
    env: options.env || getYtDlpSpawnEnv(),
    shell: false,
  });
}

module.exports = {
  findJsRuntime,
  getYtDlpRuntimeArgs,
  getYtDlpSpawnEnv,
  spawnYtDlp,
};
