import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SANDBOX_DIR = path.join(__dirname, 'src', 'sandbox');
const RUNNER_PORT = 3001;
const NEST_PORT = Number(process.env.PORT ?? 3000);

let nestProcess = null;
let nestStatus = 'starting'; // 'starting' | 'online' | 'error'
let lastError = null;
let nestLogs = '';
let syncLock = Promise.resolve();

function stripAnsi(str) {
  return str.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '');
}

function runCommand(cmd, args) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      cwd: __dirname,
      shell: true,
      env: { ...process.env, FORCE_COLOR: '0' },
    });
    let out = '';
    child.stdout?.on('data', (d) => (out += d.toString()));
    child.stderr?.on('data', (d) => (out += d.toString()));
    child.on('close', (code) => {
      resolve({ code: code ?? 1, output: stripAnsi(out).trim() });
    });
  });
}

async function stopNest() {
  if (!nestProcess) return;
  const proc = nestProcess;
  nestProcess = null;
  if (proc.exitCode !== null) return;

  await new Promise((resolve) => {
    const done = () => resolve();
    proc.once('exit', done);
    if (process.platform === 'win32') {
      spawn('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { shell: true }).on('close', done);
    } else {
      proc.kill('SIGTERM');
      setTimeout(done, 1500);
    }
  });
}

async function waitForHealth(timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (!nestProcess || nestProcess.exitCode !== null) {
      return false;
    }
    try {
      const res = await fetch(`http://localhost:${NEST_PORT}/health`);
      if (res.ok) return true;
    } catch {
      // pas encore prêt
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

async function buildAndStartNest() {
  nestStatus = 'starting';
  lastError = null;
  nestLogs = '';

  await stopNest();

  const build = await runCommand('npx', ['nest', 'build']);
  if (build.code !== 0) {
    nestStatus = 'error';
    lastError = build.output || 'Erreur de compilation TypeScript.';
    return { ok: false, stage: 'compile', output: lastError };
  }

  let bootLogs = '';
  const child = spawn(process.execPath, ['dist/main.js'], {
    cwd: __dirname,
    env: { ...process.env, PORT: String(NEST_PORT), FORCE_COLOR: '0' },
  });
  nestProcess = child;

  child.stdout?.on('data', (d) => {
    const txt = stripAnsi(d.toString());
    bootLogs += txt;
    nestLogs = (nestLogs + txt).slice(-8000);
  });
  child.stderr?.on('data', (d) => {
    const txt = stripAnsi(d.toString());
    bootLogs += txt;
    nestLogs = (nestLogs + txt).slice(-8000);
  });

  const healthy = await waitForHealth(10000);
  if (!healthy) {
    nestStatus = 'error';
    lastError = bootLogs.trim() || 'Le serveur NestJS n’a pas démarré sur /health.';
    await stopNest();
    return { ok: false, stage: 'runtime', output: lastError };
  }

  nestStatus = 'online';
  lastError = null;
  return { ok: true, logs: bootLogs.trim() };
}

async function writeSandboxFiles(files) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Aucun fichier fourni.');
  }

  // Nettoie uniquement le dossier src/sandbox
  await fs.rm(SANDBOX_DIR, { recursive: true, force: true });
  await fs.mkdir(SANDBOX_DIR, { recursive: true });

  for (const file of files) {
    if (!file || typeof file.path !== 'string' || typeof file.content !== 'string') {
      throw new Error('Format de fichier invalide.');
    }
    const cleanRel = file.path.replace(/^[/\\]+/, '');
    const fullPath = path.resolve(SANDBOX_DIR, cleanRel);
    if (!fullPath.startsWith(SANDBOX_DIR + path.sep) && fullPath !== SANDBOX_DIR) {
      throw new Error(`Chemin interdit : ${file.path}`);
    }
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, file.content, 'utf8');
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk.toString();
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload trop volumineux'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('JSON invalide'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  const url = new URL(req.url ?? '/', `http://localhost:${RUNNER_PORT}`);

  if (req.method === 'GET' && url.pathname === '/status') {
    sendJson(res, 200, {
      runner: 'online',
      nestStatus,
      nestPort: NEST_PORT,
      error: lastError,
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/sync') {
    try {
      const body = await readBody(req);
      const task = syncLock.then(async () => {
        await writeSandboxFiles(body.files);
        return await buildAndStartNest();
      });
      syncLock = task.catch(() => {});
      const result = await task;
      sendJson(res, result.ok ? 200 : 422, result);
    } catch (err) {
      sendJson(res, 400, {
        ok: false,
        stage: 'sync',
        output: err instanceof Error ? err.message : 'Erreur inconnue',
      });
    }
    return;
  }

  // Lance les tests Vitest (fichiers *.spec.ts) du dossier src/sandbox
  if (req.method === 'POST' && url.pathname === '/test') {
    const result = await runCommand('npx', ['vitest', 'run', 'src/sandbox', '--reporter=verbose']);
    sendJson(res, 200, { ok: result.code === 0, output: result.output });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(RUNNER_PORT, async () => {
  console.log(`[Playground] Runner actif sur http://localhost:${RUNNER_PORT}`);
  console.log(`[Playground] Démarrage initial de NestJS sur http://localhost:${NEST_PORT}...`);
  const res = await buildAndStartNest();
  if (res.ok) {
    console.log(`[Playground] NestJS prêt sur http://localhost:${NEST_PORT} !`);
  } else {
    console.error(`[Playground] Erreur au démarrage initial :\n${res.output}`);
  }
});

process.on('SIGINT', async () => {
  await stopNest();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await stopNest();
  process.exit(0);
});
