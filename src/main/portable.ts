import { app, dialog } from 'electron';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { getPortablePaths } from './portablePaths.js';

// A marker is added to the Windows 7z package by script/afterPack.ts.
// Store builds and development runs deliberately keep their normal Electron paths.
const executableDir = process.env['PORTABLE_EXECUTABLE_DIR'] || dirname(process.execPath);
const portableMarkerPath = join(executableDir, 'portable.mode');

export const isPortableMode = process.platform === 'win32'
  && app.isPackaged
  && !process.windowsStore
  && existsSync(portableMarkerPath);

const portablePaths = isPortableMode ? getPortablePaths(executableDir) : undefined;
export const portableDataDir = portablePaths?.dataDir;

if (portablePaths != null) {
  const electronPaths = {
    userData: portablePaths.userData,
    sessionData: portablePaths.sessionData,
    temp: portablePaths.temp,
    logs: portablePaths.logs,
    crashDumps: portablePaths.crashDumps,
  };

  try {
    for (const path of [
      portablePaths.dataDir,
      portablePaths.sessionData,
      portablePaths.temp,
      portablePaths.logs,
      portablePaths.crashDumps,
      portablePaths.outputDir,
    ]) {
      mkdirSync(path, { recursive: true });
    }

    // Fail clearly instead of silently falling back to AppData when the portable folder is read-only.
    const writeProbePath = join(portablePaths.dataDir, '.write-test');
    writeFileSync(writeProbePath, '', { flag: 'w' });
    rmSync(writeProbePath);

    // Set Electron paths before app.whenReady() and before any BrowserWindow/session is created.
    for (const [name, path] of Object.entries(electronPaths)) {
      app.setPath(name as keyof typeof electronPaths, path);
    }

    // Node.js and child processes (including FFmpeg) use these environment variables for temp files.
    process.env['TEMP'] = portablePaths.temp;
    process.env['TMP'] = portablePaths.temp;
    process.env['TMPDIR'] = portablePaths.temp;
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    const message = `Portable mode cannot write to "${portablePaths.dataDir}". Move LosslessCut to a writable folder and try again. Original error: ${detail}`;
    dialog.showErrorBox('LosslessCut portable mode', message);
    app.exit(1);
    throw new Error(message);
  }
}
