#!/bin/bash

echo "========================================"
echo "Hotfix TS - Setup Script"
echo "========================================"
echo ""

# Check Node.js
echo "[1/4] Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "Node.js not found!"
    echo ""
    read -p "Download and install Node.js v20.20.2? (y/n): " install_node
    if [[ "$install_node" =~ ^[Yy]$ ]]; then
        echo "Downloading Node.js installer..."
        OS=$(uname -s)
        ARCH=$(uname -m)
        
        if [[ "$OS" == "Linux" ]]; then
            if [[ "$ARCH" == "x86_64" ]]; then
                NODE_URL="https://nodejs.org/dist/v20.20.2/node-v20.20.2-linux-x64.tar.xz"
            elif [[ "$ARCH" == "aarch64" ]]; then
                NODE_URL="https://nodejs.org/dist/v20.20.2/node-v20.20.2-linux-arm64.tar.xz"
            else
                echo "Unsupported architecture: $ARCH"
                exit 1
            fi
        else
            echo "Unsupported OS: $OS"
            exit 1
        fi
        
        curl -L -o "/tmp/node.tar.xz" "$NODE_URL"
        echo "Extracting to /usr/local..."
        sudo tar -xJf "/tmp/node.tar.xz" -C /usr/local --strip-components=1
        echo "Node.js installed. Please restart terminal or run 'source ~/.bashrc'"
        echo "After restart, run this script again."
        exit 0
    else
        echo "Node.js is required. Exiting."
        exit 1
    fi
fi
NODE_VER=$(node -v)
echo "Node.js found: $NODE_VER"
echo ""

# Check protoc
echo "[2/4] Checking protoc..."
if ! command -v protoc &> /dev/null; then
    echo "protoc not found!"
    echo ""
    read -p "Download and install protoc v33.0? (y/n): " install_protoc
    if [[ "$install_protoc" =~ ^[Yy]$ ]]; then
        echo "Downloading protoc..."
        OS=$(uname -s)
        ARCH=$(uname -m)
        
        if [[ "$OS" == "Linux" ]]; then
            if [[ "$ARCH" == "x86_64" ]]; then
                PROTOC_URL="https://github.com/protocolbuffers/protobuf/releases/download/v33.0/protoc-33.0-linux-x86_64.zip"
            elif [[ "$ARCH" == "aarch64" ]]; then
                PROTOC_URL="https://github.com/protocolbuffers/protobuf/releases/download/v33.0/protoc-33.0-linux-aarch_64.zip"
            else
                echo "Unsupported architecture: $ARCH"
                exit 1
            fi
        else
            echo "Unsupported OS: $OS"
            exit 1
        fi
        
        curl -L -o "/tmp/protoc.zip" "$PROTOC_URL"
        echo "Extracting to /usr/local..."
        sudo unzip -o "/tmp/protoc.zip" -d /usr/local
        sudo chmod +x /usr/local/bin/protoc
        echo "protoc installed."
        export PATH="$PATH:/usr/local/bin"
    else
        echo "protoc is required for proto compilation. Exiting."
        exit 1
    fi
else
    PROTOC_VER=$(protoc --version)
    echo "protoc found: $PROTOC_VER"
fi
echo ""

# Install npm dependencies
echo "[3/4] Installing npm dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install dependencies!"
    exit 1
fi
echo "Dependencies installed."
echo ""

# Compile proto files
echo "[4/4] Compiling proto files..."
if [ ! -d "proto" ]; then
    echo "Error: 'proto' folder not found!"
    exit 1
fi

for f in proto/*.proto; do
    if [ -f "$f" ]; then
        echo "Processing: $f"
        protoc --plugin=protoc-gen-ts_proto=./node_modules/.bin/protoc-gen-ts_proto --ts_proto_out=./proto --proto_path=./proto "$f"
    fi
done

echo ""
echo "========================================"
echo "Setup complete!"
echo "========================================"
echo ""
echo "Run 'npm run dev' to start"
echo ""

# Make script executable hint
chmod +x "$0" 2>/dev/null