@echo off
setlocal
chcp 65001 >NUL
set "SW=%~dp0sw"
where py >NUL 2>NUL
if %ERRORLEVEL% EQU 0 (
  py -3 "%SW%" %*
) else (
  python "%SW%" %*
)
exit /b %ERRORLEVEL%
