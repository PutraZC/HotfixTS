#!/bin/bash
echo "Compiling proto files..."

if [ ! -d "proto" ]; then
    echo "Error: 'proto' folder not found!"
    exit 1
fi

if ! ls proto/*.proto >/dev/null 2>&1; then
    echo "Error: No .proto files found in the 'proto' folder!"
    echo ""
    echo "Please download them manually from:"
    echo "Option 1: https://git.ozmoon.xyz/cognospearurlegs/protocolbuffer/"
    echo "Option 2: https://github.com/PutraZC/HSR-Data"
    echo ""
    exit 1
fi

FOUND_TS=false
for f in proto/*.proto; do
    filename=$(basename "$f" .proto)
    if [ -f "proto/$filename.ts" ]; then
        FOUND_TS=true
        break
    fi
done

if [ "$FOUND_TS" = true ]; then
    echo "[INFO] Some .proto files already have matching .ts files."
    echo ""
    echo "1) Next (Re-compile/Overwrite)"
    echo "2) Stop"
    read -p "Select an option [1-2]: " ts_opt
    if [ "$ts_opt" != "1" ]; then
        echo "Compilation cancelled by user."
        exit 0
    fi
fi

PLUGIN_PATH="./node_modules/.bin/protoc-gen-ts_proto"

if [ ! -f "$PLUGIN_PATH" ]; then
    echo "[WARN] ts-proto not found in node_modules!"
    echo ""
    echo "1) Run 'npm install' automatically"
    echo "2) Manual install (Exit)"
    read -p "Select an option [1-2]: " npm_opt

    if [ "$npm_opt" = "1" ]; then
        echo "Running npm install..."
        npm install
        
        if [ ! -f "$PLUGIN_PATH" ]; then
            echo "[ERROR] Plugin still missing after npm install. Please check your package.json."
            exit 1
        fi
    else
        echo "Please install dependencies manually and run this script again."
        exit 1
    fi
fi

for f in proto/*.proto; do
    if [ -f "$f" ]; then
        echo "Processing: $f"
        protoc --plugin=protoc-gen-ts_proto="$PLUGIN_PATH" --ts_proto_out=./proto --proto_path=./proto "$f"
    fi
done

echo "Done! Proto files compiled to ./proto/"