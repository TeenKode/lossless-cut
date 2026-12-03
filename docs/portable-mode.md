# Windows portable mode

The Windows x64 7z build produced by this repository is a portable build. The build hook adds a `portable.mode` marker beside `LosslessCut.exe`; the application uses it to enable portable storage. Development runs and Microsoft Store builds are not affected.

## Storage layout

- `data/config.json` — application settings
- `data/session/` — Chromium/Electron session data, including cookies and cache
- `data/temp/` — Electron and Node.js temporary files; `TEMP`, `TMP` and `TMPDIR` are redirected here for child processes such as FFmpeg
- `data/logs/` — application log
- `data/crashDumps/` — crash dumps
- `Output/` — an empty folder for exports if the user selects it in the export settings

The application does not silently fall back to AppData if the portable data directory is not writable. It displays a startup error instead. Run the application from a writable location (for example, a user-owned folder or USB drive), not from a protected directory such as `C:\Program Files\`.

Exported media and project files remain governed by the user's selected output/project locations. Portable mode does not override those explicit destinations.

## Build

On the fork, open **Actions → Build/release → Run workflow** and select the `feature/windows-portable-data` branch in the branch selector. The existing workflow builds several platforms; download the `LosslessCut-win-x64.7z` artifact from the Windows x64 job. Extract the archive and run `LosslessCut.exe`; the `data` directory is created on first launch.
