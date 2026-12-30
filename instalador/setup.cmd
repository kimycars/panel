@echo off
rem Runs inside Panel-Windows.exe: unpacks the panel and starts the normal installer (Instalar.cmd).
set "D=%TEMP%\panel-instalador"
if exist "%D%" rmdir /s /q "%D%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -LiteralPath '%~dp0panel.zip' -DestinationPath '%D%' -Force"
call "%D%\Instalar.cmd"
