// eslint-disable-next-line import-js/no-extraneous-dependencies
import { describe, expect, test } from 'vitest';
import { join } from 'node:path';

import { getPortablePaths } from './portablePaths.ts';

describe('getPortablePaths', () => {
  test('keeps all portable application data below the executable directory', () => {
    const paths = getPortablePaths(join('D:', 'Apps', 'LosslessCut'));

    expect(paths).toStrictEqual({
      dataDir: join('D:', 'Apps', 'LosslessCut', 'data'),
      outputDir: join('D:', 'Apps', 'LosslessCut', 'Output'),
      userData: join('D:', 'Apps', 'LosslessCut', 'data'),
      sessionData: join('D:', 'Apps', 'LosslessCut', 'data', 'session'),
      temp: join('D:', 'Apps', 'LosslessCut', 'data', 'temp'),
      logs: join('D:', 'Apps', 'LosslessCut', 'data', 'logs'),
      crashDumps: join('D:', 'Apps', 'LosslessCut', 'data', 'crashDumps'),
    });
  });
});
