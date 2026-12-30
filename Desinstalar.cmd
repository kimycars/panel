@echo off
rem Para el panel y quita sus hooks de Claude Code y el arranque con Windows.
rem La carpeta del panel no se borra: puedes borrarla a mano después.
cd /d "%~dp0"
if exist panel.pid (
  for /f %%p in (panel.pid) do taskkill /PID %%p /F >nul 2>&1
  del panel.pid
)
if exist node\node.exe (node\node.exe configurar.js --quitar) else (node configurar.js --quitar)
pause
