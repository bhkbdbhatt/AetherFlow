import 'dotenv/config';
import { candidate, Problem } from './jobs';
import { verifyRelease } from './release';
import { openWorkspace,local } from './local';

try {
  if (process.argv.includes('--local')) openWorkspace();
  const config = candidate(false);
  await verifyRelease(process.env.RELEASE_VERSION ?? '',config);
  console.info(JSON.stringify({status:'SUCCESS',revision:config.revision}));
} catch (error) {
  console.error(JSON.stringify({status:'BLOCKED',reason:error instanceof Problem ? error.message : 'Verification failed.'}));
  process.exitCode = 1;
} finally {
  local?.close();
}
