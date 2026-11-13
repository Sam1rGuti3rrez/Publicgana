@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0analizar-publigana.ps1"
exit /b %ERRORLEVEL%
