@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || goto folder_error

where.exe node.exe >nul 2>&1 || goto node_error
where.exe npm.cmd >nul 2>&1 || goto npm_error
if not exist "package.json" goto files_error
if not exist "node_modules\.bin\vite.cmd" goto install
if not exist "node_modules\react\package.json" goto install
if not exist "node_modules\@tailwindcss\vite\package.json" goto install
goto start_blog

:install
if not exist "package-lock.json" goto files_error
echo Installing blog dependencies. The first run may take a few minutes...
call npm.cmd ci
if errorlevel 1 goto install_error

:start_blog
echo Starting the blog. Keep this window open and press Ctrl+C to stop.
call npm.cmd run dev -- --open
if errorlevel 1 goto start_error
popd
exit /b 0

:node_error
echo ERROR: Node.js was not found. Install Node.js LTS from https://nodejs.org/ and try again.
goto failed

:npm_error
echo ERROR: npm.cmd was not found. Reinstall Node.js LTS with npm enabled and try again.
goto failed

:files_error
echo ERROR: Missing package.json or package-lock.json. Extract the complete blog folder first.
goto failed

:install_error
echo ERROR: npm.cmd ci failed. Check your internet connection and the npm error above.
goto failed

:start_error
echo ERROR: The blog could not start. Check the error above and your Node.js version.
goto failed

:folder_error
echo ERROR: Could not open the blog folder. Extract the project to a local folder first.
goto wait_for_key

:failed
popd
:wait_for_key
pause
exit /b 1
