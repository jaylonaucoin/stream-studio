const fs = require('fs');
const path = require('path');
const https = require('https');
const { execFileSync } = require('child_process');

const YT_DLP_MAX_AGE_DAYS = 90;

const binDir = path.join(__dirname, '..', 'bin');
const platform = process.platform;
const arch = process.arch;

// Ensure bin directory exists
if (!fs.existsSync(binDir)) {
  fs.mkdirSync(binDir, { recursive: true });
}

const ALLOWED_DOWNLOAD_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
]);

function assertAllowedDownloadUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`Invalid download URL: ${url}`);
  }
  if (parsed.protocol !== 'https:' || !ALLOWED_DOWNLOAD_HOSTS.has(parsed.hostname)) {
    throw new Error(`Refusing to download from ${parsed.hostname || url}`);
  }
  return parsed;
}

function assertDestInsideBinDir(dest) {
  const resolvedDest = path.resolve(dest);
  const resolvedBinDir = path.resolve(binDir);
  if (resolvedDest !== resolvedBinDir && !resolvedDest.startsWith(resolvedBinDir + path.sep)) {
    throw new Error('Refusing to write a download outside bin/');
  }
}

// Helper function to make HTTP request
function httpsRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = assertAllowedDownloadUrl(url);
    } catch (error) {
      reject(error);
      return;
    }

    https.get(parsed, options, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        const nextUrl = new URL(response.headers.location, parsed).href;
        return httpsRequest(nextUrl, options).then(resolve).catch(reject);
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
      }
      resolve(response);
    }).on('error', reject);
  });
}

// Helper function to download file
function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    try {
      assertDestInsideBinDir(dest);
    } catch (error) {
      reject(error);
      return;
    }

    httpsRequest(url).then((response) => {
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
      file.on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    }).catch(reject);
  });
}

function readYtDlpVersion(destPath) {
  try {
    return execFileSync(destPath, ['--version'], { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

function isYtDlpStale(destPath) {
  const version = readYtDlpVersion(destPath);
  const match = /^(\d{4})\.(\d{2})\.(\d{2})/.exec(version || '');
  if (!match) {
    return true;
  }

  const releasedAt = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const ageDays = (Date.now() - releasedAt) / (24 * 60 * 60 * 1000);
  return ageDays > YT_DLP_MAX_AGE_DAYS;
}

async function downloadYtDlp() {
  let url, filename;
  
  if (platform === 'win32') {
    filename = 'yt-dlp.exe';
    url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe';
  } else if (platform === 'darwin') {
    filename = 'yt-dlp';
    url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos';
  } else {
    filename = 'yt-dlp';
    url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp';
  }
  
  const destPath = path.join(binDir, filename);
  
  if (fs.existsSync(destPath)) {
    if (platform !== 'win32') {
      fs.chmodSync(destPath, 0o755);
    }
    if (!isYtDlpStale(destPath)) {
      return true;
    }
    fs.unlinkSync(destPath);
  }
  
  
  try {
    await downloadFile(url, destPath);
    
    // Make executable on Unix systems
    if (platform !== 'win32') {
      fs.chmodSync(destPath, 0o755);
    }
    
    return true;
  } catch (error) {
    console.error(`✗ Failed to download ${filename}:`, error.message);
    return false;
  }
}

async function downloadFfmpeg() {
  const destName = platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  const destPath = path.join(binDir, destName);

  if (fs.existsSync(destPath)) {
    if (platform !== 'win32') fs.chmodSync(destPath, 0o755);
    return true;
  }

  try {
    const srcPath = require('ffmpeg-static');
    if (!srcPath || !fs.existsSync(srcPath)) {
      console.warn('ffmpeg-static binary not found; install with npm install');
      return true; // non-fatal, user can use system ffmpeg
    }
    fs.copyFileSync(srcPath, destPath);
    if (platform !== 'win32') fs.chmodSync(destPath, 0o755);
    return true;
  } catch (err) {
    console.warn('Could not copy ffmpeg from ffmpeg-static:', err.message);
    return true; // non-fatal
  }
}

async function main() {
  
  const results = await Promise.all([
    downloadYtDlp(),
    downloadFfmpeg()
  ]);
  
  const success = results.every(r => r);
  
  if (success) {
  } else {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

