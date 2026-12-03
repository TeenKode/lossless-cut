import { app } from 'electron';
import { constants, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

// A marker is added to the Windows 7z package by script/afterPack.ts.
// Store builds and development runs deliberately keep their normal Electron paths.
const executableDir = process.env['PORTABLE_EXECUTABLE_DIR'] || dirname(process.execPath);
const portableMarkerPath = join(executableDir, 'portable.mode');

export const isPortableMode = process.platform === 'win32'
  && app.isPackaged
  && !process.windowsStore
  && existsSync(portableMarkerPath);

export const portableDataDir = isPortableMode ? join(executableDir, 'data') : undefined;

if (portableDataDir != null) {
  const paths = {
    userData: portableDataDir,
    sessionData: join(portableDataDir, 'session'),
    temp: join(portableDataDir, 'temp'),
    logs: join(portableDataDir, 'logs'),
    crashDumps: join(portableDataDir, 'crashDumps'),
  };

  try {
    for (const path of [portableDataDir, ...Object.values(paths).filter((path) => path !== portableDataDir), join(executableDir, 'Output')]) {
      mkdirSync(path, { recursive: true });
    }

    // Fail clearly instead of silently falling back to AppData when the portable folder is read-only.
    const writeProbePath = join(portableDataDir, '.write-test');
    writeFileSync(writeProbePath, '', { flag: 'w' });
    rmSync(writeProbePath);

    for (const [name, path] of Object.entries(paths)) {
      app.setPath(name as keyof typeof paths, path);
    }

    // Node.js and child processes (including FFmpeg) use these environment variables for temp files.
    process.env['TEMP'] = paths.temp;
    process.env['TMP'] = paths.temp;
    process.env['TMPDIR'] = paths.temp;
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`Portable mode cannot write to "${portableDataDir}". Move LosslessCut to a writable folder and try again. Original error: ${detail}`);
  }
}
