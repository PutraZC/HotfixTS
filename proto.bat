@echo off
echo Compiling proto files...

if not exist "proto" (
    echo Error: 'proto' folder not found!
    exit /b 1
)

for %%f in (proto\*.proto) do (
    echo Processing: %%f
    protoc --plugin=protoc-gen-ts_proto=.\node_modules\.bin\protoc-gen-ts_proto.cmd --ts_proto_out=./proto --ts_proto_opt=esModuleInterop=true,outputTypeOnly=false,useOptionals=true,exportCommonSymbols=false --proto_path=./proto %%f
)

echo Done! Proto files compiled to ./proto/