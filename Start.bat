@echo off
setlocal enabledelayedexpansion

:: Anchor to the folder containing this .bat file (strips trailing backslash)
set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"

:: Auto-discover Backend folder if not explicitly set
if not defined BACKEND_DIR (
  if exist "%ROOT_DIR%\Backend\server.py" (
    set "BACKEND_DIR=%ROOT_DIR%\Backend"
  ) else if exist "%ROOT_DIR%\ChofiasGlam\Backend\server.py" (
    set "BACKEND_DIR=%ROOT_DIR%\ChofiasGlam\Backend"
  ) else (
    echo [ERROR] Could not locate Backend\server.py relative to "%ROOT_DIR%".
    pause
    exit /b 1
  )
)

:: Auto-discover Frontend folder if not explicitly set
if not defined FRONTEND_DIR (
  if exist "%ROOT_DIR%\package.json" (
    set "FRONTEND_DIR=%ROOT_DIR%"
  ) else if exist "%ROOT_DIR%\Frontend\package.json" (
    set "FRONTEND_DIR=%ROOT_DIR%\Frontend"
  ) else if exist "%ROOT_DIR%\chofias-glam\package.json" (
    set "FRONTEND_DIR=%ROOT_DIR%\chofias-glam"
  ) else if exist "%ROOT_DIR%\ChofiasGlam\Frontend\package.json" (
    set "FRONTEND_DIR=%ROOT_DIR%\ChofiasGlam\Frontend"
  ) else (
    for /f "delims=" %%F in ('dir /b /s "%ROOT_DIR%\package.json" 2^>nul') do (
      echo "%%~dpF" | find /i "\node_modules\" >nul
      if errorlevel 1 (
        set "FRONTEND_DIR=%%~dpF"
        if "!FRONTEND_DIR:~-1!"=="\" set "FRONTEND_DIR=!FRONTEND_DIR:~0,-1!"
        goto :found_frontend
      )
    )
  )
)

:found_frontend
if not defined FRONTEND_DIR (
  echo [ERROR] Could not locate package.json for the frontend relative to "%ROOT_DIR%".
  pause
  exit /b 1
)

echo Root:     "%ROOT_DIR%"
echo Backend:  "%BACKEND_DIR%"
echo Frontend: "%FRONTEND_DIR%"
echo.

echo Starting Chofia's Glam Python API Server...
start "Chofia's Glam API Server" cmd /k "cd /d ""%BACKEND_DIR%"" && python server.py"

:: Clear stale Vite cache/lock before starting dev server so EPERM does not kill it
set "VITE_CACHE=%FRONTEND_DIR%\node_modules\.vite"
if exist "%VITE_CACHE%" (
  echo Clearing stale Vite cache at "%VITE_CACHE%"...
  rmdir /s /q "%VITE_CACHE%" >nul 2>&1
  if exist "%VITE_CACHE%" (
    taskkill /f /im node.exe >nul 2>&1
    timeout /t 1 /nobreak >nul
    rmdir /s /q "%VITE_CACHE%" >nul 2>&1
  )
)

echo Starting Chofia's Glam Frontend...
start "Chofia's Glam Frontend" cmd /k "cd /d ""%FRONTEND_DIR%"" && npx vite --force"

endlocal