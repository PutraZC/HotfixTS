@echo off
setlocal enabledelayedexpansion

echo ========================================
echo Hotfix TS - Setup Script
echo ========================================
echo.

:: Check Node.js
echo [1/4] Checking Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js not found!
    echo.
    set /p install_node="Download and install Node.js v20.20.2? (y/n): "
    if /i "!install_node!"=="y" (
        echo Downloading Node.js installer...
        curl -L -o "%TEMP%\node-v20.20.2-x64.msi" https://nodejs.org/dist/v20.20.2/node-v20.20.2-x64.msi
        echo Running installer...
        msiexec /i "%TEMP%\node-v20.20.2-x64.msi"
        echo Please restart this script after Node.js installation completes.
        pause
        exit /b 0
    ) else (
        echo Node.js is required. Exiting.
        pause
        exit /b 1
    )
)
for /f "tokens=*" %%i in ('node -v') do set NODE_VER=%%i
echo Node.js found: %NODE_VER%
echo.

:: Check protoc
echo [2/4] Checking protoc...
where protoc >nul 2>&1
if %errorlevel% neq 0 (
    echo protoc not found!
    echo.
    set /p install_protoc="Download and install protoc v33.0? (y/n): "
    if /i "!install_protoc!"=="y" (
        echo Downloading protoc...
        curl -L -o "%TEMP%\protoc-33.0-win64.zip" https://github.com/protocolbuffers/protobuf/releases/download/v33.0/protoc-33.0-win64.zip
        
        echo Extracting to C:\Program Files\protoc...
        if not exist "C:\Program Files\protoc" mkdir "C:\Program Files\protoc"
        powershell -command "Expand-Archive -Path '%TEMP%\protoc-33.0-win64.zip' -DestinationPath 'C:\Program Files\protoc' -Force"
        
        echo Adding to PATH...
        setx PATH "%PATH%;C:\Program Files\protoc\bin" >nul
        set PATH="%PATH%;C:\Program Files\protoc\bin"
        
        echo protoc installed. Please restart terminal to use protoc globally.
        echo For now, continuing with local path...
    ) else (
        echo protoc is required for proto compilation. Exiting.
        pause
        exit /b 1
    )
) else (
    for /f "tokens=*" %%i in ('protoc --version') do set PROTOC_VER=%%i
    echo protoc found: !PROTOC_VER!
)
echo.

:: Install npm dependencies
echo [3/4] Installing npm dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Failed to install dependencies!
    pause
    exit /b 1
)
echo Dependencies installed.
echo.

:: Compile proto files
echo [4/4] Compiling proto files...
if not exist "proto" (
    echo Error: 'proto' folder not found!
    pause
    exit /b 1
)

for %%f in (proto\*.proto) do (
    echo Processing: %%f
    
    :: Try system protoc first
    where protoc >nul 2>&1
    if %errorlevel% equ 0 (
        protoc --plugin=protoc-gen-ts_proto=.\node_modules\.bin\protoc-gen-ts_proto.cmd --ts_proto_out=./proto --proto_path=./proto %%f
    ) else (
        :: Fallback to local protoc
        "C:\Program Files\protoc\bin\protoc" --plugin=protoc-gen-ts_proto=.\node_modules\.bin\protoc-gen-ts_proto.cmd --ts_proto_out=./proto --proto_path=./proto %%f
    )
)

echo.
echo ========================================
echo Setup complete!
echo ========================================
echo.
echo Run 'npm run dev' to start
echo.

pause