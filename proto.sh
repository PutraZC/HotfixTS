#!/bin/bash
echo "Compiling proto files..."

if [ ! -d "proto" ]; then
    echo "Error: 'proto' folder not found!"
    exit 1
fi

for f in proto/*.proto; do
    if [ -f "$f" ]; then
        echo "Processing: $f"
        protoc --plugin=protoc-gen-ts_proto=./node_modules/.bin/protoc-gen-ts_proto --ts_proto_out=./proto --ts_proto_opt=esModuleInterop=true,outputTypeOnly=false,useOptionals=true,exportCommonSymbols=false --proto_path=./proto "$f"
    fi
done

echo "Done! Proto files compiled to ./proto/"