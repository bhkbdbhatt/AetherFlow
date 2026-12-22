import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';

const jar = process.env.FIRESTORE_EMULATOR_JAR;
if (!jar) throw Error('Set FIRESTORE_EMULATOR_JAR to the local emulator jar.');
const emulator = spawn('java',['-Xmx256m','-XX:ActiveProcessorCount=2','-jar',jar,'--host','127.0.0.1','--port','18782',
  '--project_id','demo-aetherflow','--rules','firestore.rules'],{stdio:['ignore','pipe','pipe']});
try {
  await new Promise((resolve,reject) => {
    const timeout = setTimeout(() => reject(Error('Emulator startup timed out')),90000);
    emulator.once('exit',() => {clearTimeout(timeout); reject(Error('Emulator stopped'));});
    for (const input of [emulator.stdout,emulator.stderr]) {
      createInterface({input}).on('line',line => {
        if (line.includes('Dev App Server is now running')) {clearTimeout(timeout); resolve();}
        if (/error|exception/i.test(line)) console.error(line);
      });
    }
  });
  const tests = spawn(process.execPath,['--import','tsx','--test','tests/firestore.integration.ts'],{
    stdio:'inherit',env:{...process.env,FIRESTORE_EMULATOR_HOST:'127.0.0.1:18782'},
  });
  const [code] = await once(tests,'exit');
  process.exitCode = code ?? 1;
} finally {
  emulator.kill();
}
