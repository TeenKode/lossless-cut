import { join } from 'node:path';

export function getPortablePaths(executableDir: string) {
  const dataDir = join(executableDir, 'data');
  return {
    dataDir,
    outputDir: join(executableDir, 'Output'),
    userData: dataDir,
    sessionData: join(dataDir, 'session'),
    temp: join(dataDir, 'temp'),
    logs: join(dataDir, 'logs'),
    crashDumps: join(dataDir, 'crashDumps'),
  };
}
