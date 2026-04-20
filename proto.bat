@echo off
setlocal EnableDelayedExpansion
echo Compiling proto files...

if not exist "proto" (
    echo Error: 'proto' folder not found!
    exit /b 1
)

if not exist "proto\*.proto" (
    echo Error: No .proto files found in the 'proto' folder!
    echo.
    echo [1] Open Git Ozmoon (Protocol Buffer)
    echo [2] Open GitHub PutraZC (HSR-Data)
    echo [3] Exit
    echo.
    
    choice /c 123 /m "Select an option:"
    
    if errorlevel 3 exit /b 0
    if errorlevel 2 (
        start "" "https://github.com/PutraZC/HSR-Data"
        exit /b 0
    )
    if errorlevel 1 (
        start "" "https://git.ozmoon.xyz/cognospearurlegs/protocolbuffer/"
        exit /b 0
    )
)

set "FOUND_TS=false"
for %%f in (proto\*.proto) do (
    if exist "proto\%%~nf.ts" (
        set "FOUND_TS=true"
    )
)

if "!FOUND_TS!"=="true" (
    echo [INFO] Some .proto files already have matching .ts files.
    echo.
    echo [1] Next (Re-compile/Overwrite)
    echo [2] Stop
    echo.

    choice /c 12 /m "Select an option:"

    if errorlevel 2 (
        echo Compilation cancelled by user.
        exit /b 0
    )
)

if not exist ".\node_modules\.bin\protoc-gen-ts_proto.cmd" (
    echo [WARN] ts-proto not found in node_modules!
    echo.
    echo [1] Run 'npm install' automatically
    echo [2] Manual install (Exit)
    echo.

    choice /c 12 /m "Select an option:"

    if errorlevel 2 (
        echo Please install dependencies manually and run this script again.
        exit /b 1
    )
    if errorlevel 1 (
        echo Running npm install...
        call npm install
        
        if not exist ".\node_modules\.bin\protoc-gen-ts_proto.cmd" (
            echo [ERROR] Plugin still missing after npm install. Please check your package.json.
            exit /b 1
        )
    )
)

for %%f in (proto\*.proto) do (
    echo Processing: %%f
    protoc --plugin=protoc-gen-ts_proto=.\node_modules\.bin\protoc-gen-ts_proto.cmd --ts_proto_out=./proto --proto_path=./proto %%f
)

echo Done! Proto files compiled to ./proto/