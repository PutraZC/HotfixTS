#!/bin/bash

echo "========================================"
echo "Hotfix TS - Setup Script (Linux)"
echo "========================================"
echo ""

# Detect package manager
detect_pm() {
    if command -v apt &> /dev/null; then
        echo "apt"
    elif command -v yum &> /dev/null; then
        echo "yum"
    elif command -v dnf &> /dev/null; then
        echo "dnf"
    elif command -v pacman &> /dev/null; then
        echo "pacman"
    elif command -v zypper &> /dev/null; then
        echo "zypper"
    else
        echo "unknown"
    fi
}

PM=$(detect_pm)

# Check Node.js
echo "[1/5] Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "Node.js not found!"
    echo ""
    echo "Install options:"
    echo "  1) Install via package manager ($PM)"
    echo "  2) Download from nodejs.org"
    echo "  3) Skip (exit)"
    read -p "Choose (1/2/3): " node_choice
    
    case $node_choice in
        1)
            echo "Installing Node.js via $PM..."
            case $PM in
                apt)
                    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
                    sudo apt install -y nodejs
                    ;;
                yum|dnf)
                    curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo -E bash -
                    sudo $PM install -y nodejs
                    ;;
                pacman)
                    sudo pacman -S nodejs npm
                    ;;
                zypper)
                    sudo zypper install nodejs20 npm20
                    ;;
                *)
                    echo "Unsupported package manager. Please install Node.js manually."
                    exit 1
                    ;;
            esac
            ;;
        2)
            echo "Downloading Node.js..."
            ARCH=$(uname -m)
            if [[ "$ARCH" == "x86_64" ]]; then
                NODE_URL="https://nodejs.org/dist/v20.20.2/node-v20.20.2-linux-x64.tar.xz"
            elif [[ "$ARCH" == "aarch64" ]]; then
                NODE_URL="https://nodejs.org/dist/v20.20.2/node-v20.20.2-linux-arm64.tar.xz"
            else
                echo "Unsupported architecture: $ARCH"
                exit 1
            fi
            
            curl -L -o "/tmp/node.tar.xz" "$NODE_URL"
            echo "Extracting to /usr/local..."
            sudo tar -xJf "/tmp/node.tar.xz" -C /usr/local --strip-components=1
            ;;
        *)
            echo "Node.js is required. Exiting."
            exit 1
            ;;
    esac
    
    echo "Node.js installed. Please restart terminal or run:"
    echo "  export PATH=\"/usr/local/bin:\$PATH\""
    echo "  source ~/.bashrc"
    echo "After that, run this script again."
    exit 0
fi

NODE_VER=$(node -v)
NPM_VER=$(npm -v)
echo "Node.js found: $NODE_VER (npm $NPM_VER)"
echo ""

# Check unzip
echo "[2/5] Checking unzip..."
if ! command -v unzip &> /dev/null; then
    echo "unzip not found. Installing..."
    case $PM in
        apt) sudo apt install -y unzip ;;
        yum|dnf) sudo $PM install -y unzip ;;
        pacman) sudo pacman -S unzip ;;
        zypper) sudo zypper install unzip ;;
        *) echo "Please install unzip manually."; exit 1 ;;
    esac
fi
echo "unzip found."
echo ""

# Check protoc
echo "[3/5] Checking protoc..."
if ! command -v protoc &> /dev/null; then
    echo "protoc not found!"
    echo ""
    echo "Install options:"
    echo "  1) Install via package manager ($PM)"
    echo "  2) Download from GitHub releases"
    echo "  3) Skip (exit)"
    read -p "Choose (1/2/3): " protoc_choice
    
    case $protoc_choice in
        1)
            echo "Installing protobuf via $PM..."
            case $PM in
                apt) sudo apt install -y protobuf-compiler ;;
                yum|dnf) sudo $PM install -y protobuf-compiler ;;
                pacman) sudo pacman -S protobuf ;;
                zypper) sudo zypper install protobuf ;;
                *) echo "Unsupported package manager."; exit 1 ;;
            esac
            ;;
        2)
            echo "Downloading protoc v33.0..."
            ARCH=$(uname -m)
            if [[ "$ARCH" == "x86_64" ]]; then
                PROTOC_URL="https://github.com/protocolbuffers/protobuf/releases/download/v33.0/protoc-33.0-linux-x86_64.zip"
            elif [[ "$ARCH" == "aarch64" ]]; then
                PROTOC_URL="https://github.com/protocolbuffers/protobuf/releases/download/v33.0/protoc-33.0-linux-aarch_64.zip"
            else
                echo "Unsupported architecture: $ARCH"
                exit 1
            fi
            
            curl -L -o "/tmp/protoc.zip" "$PROTOC_URL"
            echo "Extracting to /usr/local..."
            sudo unzip -o "/tmp/protoc.zip" -d /usr/local
            sudo chmod +x /usr/local/bin/protoc
            ;;
        *)
            echo "protoc is required. Exiting."
            exit 1
            ;;
    esac
    
    export PATH="$PATH:/usr/local/bin"
    echo "protoc installed."
fi

PROTOC_VER=$(protoc --version 2>/dev/null || echo "unknown")
echo "protoc found: $PROTOC_VER"
echo ""

# Install npm dependencies
echo "[4/5] Installing npm dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install dependencies!"
    exit 1
fi
echo "Dependencies installed."
echo ""

# Compile proto files
echo "[5/5] Compiling proto files..."
if [ ! -d "proto" ]; then
    echo "Warning: 'proto' folder not found, creating..."
    mkdir -p proto
fi

PROTO_COUNT=0
for f in proto/*.proto; do
    if [ -f "$f" ]; then
        echo "Processing: $f"
        protoc --plugin=protoc-gen-ts_proto=./node_modules/.bin/protoc-gen-ts_proto --ts_proto_out=./proto --proto_path=./proto "$f"
        if [ $? -eq 0 ]; then
            PROTO_COUNT=$((PROTO_COUNT + 1))
        fi
    fi
done

if [ $PROTO_COUNT -eq 0 ]; then
    echo "No .proto files found in proto/ folder."
    echo "Please add your .proto files and run: npm run proto"
fi

echo ""
echo "========================================"
echo "Setup complete!"
echo "========================================"
echo ""
echo "To start:"
echo "  Development: npm run dev"
echo "  Production:  npm run build && npm start"
echo ""
echo "Note: On Linux, use 'npm start' for production."
echo ""

chmod +x "$0" 2>/dev/null