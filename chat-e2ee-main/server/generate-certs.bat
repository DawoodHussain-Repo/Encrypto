@echo off
REM Generate SSL certificates for HTTPS development on Windows
REM Usage: .\generate-certs.bat (in PowerShell) or generate-certs.bat (in CMD)

echo ========================================
echo SSL Certificate Generator
echo ========================================
echo.

REM Create certs directory if it doesn't exist
if not exist certs (
    echo Creating certs directory...
    mkdir certs
    echo Directory created.
) else (
    echo certs directory already exists.
)
echo.

REM Check if OpenSSL is available
echo Checking for OpenSSL...
where openssl >nul 2>nul
if not errorlevel 0 goto no_openssl

echo OpenSSL found!
echo.
goto generate_cert

:no_openssl
echo.
echo [ERROR] OpenSSL not found in PATH!
echo.
echo OpenSSL is required to generate certificates.
echo.
echo Options to install OpenSSL:
echo 1. Download Win32OpenSSL: https://slproweb.com/products/Win32OpenSSL.html
echo    - Install and add to PATH
echo.
echo 2. Use Git Bash (if Git is installed):
echo    - Open Git Bash
echo    - Navigate to server folder
echo    - Run: openssl req -x509 -newkey rsa:4096 -keyout certs/key.pem -out certs/cert.pem -days 365 -nodes -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
echo.
echo 3. Use WSL (Windows Subsystem for Linux):
echo    - Open WSL terminal
echo    - Run the same openssl command as above
echo.
pause
exit /b 1

:generate_cert
REM Generate private key and certificate
echo Generating self-signed certificate for localhost...
echo This may take a few seconds...
echo.

openssl req -x509 -newkey rsa:4096 -keyout certs\key.pem -out certs\cert.pem -days 365 -nodes -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"

if errorlevel 1 goto cert_error

echo.
echo ========================================
echo [SUCCESS] Certificates generated!
echo ========================================
echo.
echo Files created:
echo   - certs\key.pem  (Private Key)
echo   - certs\cert.pem (Certificate)
echo ========================================
echo.
goto end

:cert_error
echo.
echo ========================================
echo [ERROR] Failed to generate certificates
echo ========================================
echo.
echo Possible issues:
echo - OpenSSL command failed
echo - Permission denied (run as administrator)
echo - Invalid OpenSSL installation
echo.
echo Please check the error message above.
echo.
pause
exit /b 1

:end
echo Press any key to exit...
pause >nul
