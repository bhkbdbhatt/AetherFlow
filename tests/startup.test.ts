import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('a busy port produces actionable startup guidance without a stack trace', async t => {
  const listener = createServer().listen(0, '127.0.0.1');
  t.after(() => listener.close());
  await once(listener, 'listening');
  const address = listener.address();
  if (!address || typeof address === 'string') throw Error('Missing test port');
  const home = mkdtempSync(join(tmpdir(), 'aether-startup-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const child = spawn(process.execPath, ['--import', 'tsx', 'server.ts', '--production', '--local'], {
    env: { ...process.env, HOME: home, USERPROFILE: home, PORT: String(address.port) },
    timeout: 30000,
  });
  let errors = '';
  child.stderr.on('data', chunk => { errors += chunk; });
  const [code] = await once(child, 'close');
  assert.equal(code, 1);
  assert.match(errors, new RegExp(`Port ${address.port} is already in use`));
  assert.match(errors, /PORT=/);
  assert.doesNotMatch(errors, /Unhandled 'error'/);
});
