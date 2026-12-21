import { createRequire } from 'node:module';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const fs = require('fs');

const originalPath = process.env.PATH;

beforeEach(() => {
  vi.restoreAllMocks();
  process.env.PATH = '/usr/bin:/bin';
});

afterEach(() => {
  process.env.PATH = originalPath;
  vi.restoreAllMocks();
});

describe('findJsRuntime', () => {
  it('prefers Deno from a well-known install directory', () => {
    const denoPath =
      process.platform === 'win32'
        ? path.join(os.homedir(), '.deno', 'bin', 'deno.exe')
        : '/opt/homebrew/bin/deno';

    vi.spyOn(fs, 'existsSync').mockImplementation((candidate) => candidate === denoPath);
    vi.spyOn(fs, 'statSync').mockReturnValue({ isFile: () => true });

    const { findJsRuntime } = require('./js-runtime.js');
    expect(findJsRuntime()).toEqual({ runtime: 'deno', path: denoPath });
  });

  it('falls back to Node when Deno is missing', () => {
    const nodePath =
      process.platform === 'win32'
        ? path.join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs', 'node.exe')
        : '/opt/homebrew/bin/node';

    vi.spyOn(fs, 'existsSync').mockImplementation((candidate) => candidate === nodePath);
    vi.spyOn(fs, 'statSync').mockReturnValue({ isFile: () => true });

    const { findJsRuntime } = require('./js-runtime.js');
    expect(findJsRuntime()).toEqual({ runtime: 'node', path: nodePath });
  });

  it('returns null when no runtime is installed', () => {
    vi.spyOn(fs, 'existsSync').mockReturnValue(false);

    const { findJsRuntime } = require('./js-runtime.js');
    expect(findJsRuntime()).toBeNull();
  });
});

describe('getYtDlpRuntimeArgs', () => {
  it('passes an absolute Deno path to yt-dlp', () => {
    const denoPath =
      process.platform === 'win32'
        ? path.join(os.homedir(), '.deno', 'bin', 'deno.exe')
        : '/opt/homebrew/bin/deno';

    vi.spyOn(fs, 'existsSync').mockImplementation((candidate) => candidate === denoPath);
    vi.spyOn(fs, 'statSync').mockReturnValue({ isFile: () => true });

    const { getYtDlpRuntimeArgs } = require('./js-runtime.js');
    expect(getYtDlpRuntimeArgs()).toEqual(['--js-runtimes', `deno:${denoPath}`]);
  });

  it('returns no extra args when no runtime is found', () => {
    vi.spyOn(fs, 'existsSync').mockReturnValue(false);

    const { getYtDlpRuntimeArgs } = require('./js-runtime.js');
    expect(getYtDlpRuntimeArgs()).toEqual([]);
  });
});

describe('spawnYtDlp', () => {
  it('rejects a missing binary path', () => {
    const { spawnYtDlp } = require('./js-runtime.js');
    expect(() => spawnYtDlp('', ['--version'])).toThrow('yt-dlp path is required');
  });

  it('rejects non-string arguments', () => {
    const { spawnYtDlp } = require('./js-runtime.js');
    expect(() => spawnYtDlp('/usr/bin/yt-dlp', ['--version', 1])).toThrow(
      'yt-dlp arguments must be strings'
    );
  });

  it('refuses to spawn a binary that is not yt-dlp', () => {
    const { spawnYtDlp } = require('./js-runtime.js');
    expect(() => spawnYtDlp('/bin/zsh', ['--version'])).toThrow(
      'Refusing to spawn a binary that is not yt-dlp'
    );
  });
});

describe('getYtDlpSpawnEnv', () => {
  it('adds well-known runtime directories to PATH', () => {
    const { getYtDlpSpawnEnv } = require('./js-runtime.js');
    const env = getYtDlpSpawnEnv();
    if (process.platform === 'win32') {
      expect(env.PATH).toContain(path.join(os.homedir(), '.deno', 'bin'));
    } else {
      expect(env.PATH.split(path.delimiter)).toContain('/opt/homebrew/bin');
    }
    expect(env.PATH).toContain('/usr/bin');
  });
});
