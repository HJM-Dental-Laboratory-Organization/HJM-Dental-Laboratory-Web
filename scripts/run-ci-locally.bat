@echo off
REM Local CI/CD Pipeline Runner for Windows
REM This script runs the same checks as the GitHub Actions CI pipeline locally

setlocal enabledelayedexpansion

REM Configuration
set FRONTEND_DIR=frontend
set FAILED_CHECKS=0
set PASSED_CHECKS=0

REM Check if frontend directory exists
if not exist "%FRONTEND_DIR%" (
    echo Error: Frontend directory not found: %FRONTEND_DIR%
    exit /b 1
)

cd /d "%FRONTEND_DIR%"

REM Check if node_modules exists
if not exist "node_modules" (
    echo.
    echo ========================================
    echo Installing Dependencies
    echo ========================================
    echo.
    call npm ci
    if !errorlevel! equ 0 (
        echo [OK] Dependencies installed
        set /a PASSED_CHECKS+=1
    ) else (
        echo [FAILED] Dependencies installation failed
        set /a FAILED_CHECKS+=1
    )
)

REM Run linting
echo.
echo ========================================
echo Running ESLint
echo ========================================
echo.
call npm run lint >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] ESLint passed
    set /a PASSED_CHECKS+=1
) else (
    echo [FAILED] ESLint failed
    set /a FAILED_CHECKS+=1
)

REM Check formatting
echo.
echo ========================================
echo Checking Code Formatting
echo ========================================
echo.
call npm run format:check >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Prettier check passed
    set /a PASSED_CHECKS+=1
) else (
    echo [FAILED] Prettier check failed
    echo [WARNING] Run 'npm run format' to fix formatting
    set /a FAILED_CHECKS+=1
)

REM Run tests
echo.
echo ========================================
echo Running Tests
echo ========================================
echo.
call npm run test:run >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Tests passed
    set /a PASSED_CHECKS+=1
) else (
    echo [FAILED] Tests failed
    set /a FAILED_CHECKS+=1
)

REM Check coverage
echo.
echo ========================================
echo Checking Test Coverage
echo ========================================
echo.
call npm run test:coverage >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Coverage check passed
    set /a PASSED_CHECKS+=1
) else (
    echo [FAILED] Coverage check failed
    set /a FAILED_CHECKS+=1
)

REM Build project
echo.
echo ========================================
echo Building Project
echo ========================================
echo.
call npm run build >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Build successful
    set /a PASSED_CHECKS+=1
    
    REM Check build size
    for /f "tokens=*" %%A in ('dir /s /b dist ^| find /c /v ""') do (
        echo [OK] Build created
    )
) else (
    echo [FAILED] Build failed
    set /a FAILED_CHECKS+=1
)

REM Run npm audit
echo.
echo ========================================
echo Running Security Audit
echo ========================================
echo.
call npm audit --audit-level=moderate >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] No security vulnerabilities found
    set /a PASSED_CHECKS+=1
) else (
    echo [WARNING] Security vulnerabilities found
)

REM Summary
echo.
echo ========================================
echo CI Pipeline Summary
echo ========================================
echo.
echo Passed checks: %PASSED_CHECKS%
echo Failed checks: %FAILED_CHECKS%
echo.

if %FAILED_CHECKS% equ 0 (
    echo All checks passed!
    echo.
    exit /b 0
) else (
    echo Some checks failed. Please fix the issues above.
    echo.
    exit /b 1
)
