@echo off
rem Arranca el panel del iPad. Para que arranque con Windows: Win+R, shell:startup, y deja ahí un acceso directo a este fichero.
cd /d "%~dp0"
node server.js
