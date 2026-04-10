# Hotfix TS

Auto Fetch Gateserver & commit to repo

## Requirements
- [NodeJS](https://nodejs.org/en/download)
- [protoc](https://github.com/protocolbuffers/protobuf/releases)
- [Git](https://git-scm.com/install/)

## Setup
1. clone repo `git clone https://git.ozmoon.xyz/ozmoon/HotfixTS.git`
2. Install dependencies:
```bash
npm install
```
3. Place your `.proto` files in the /proto folder 
5. Compile proto:
- Windows: Run `proto.bat`
- Linux/Mac: `chmod +x compile-proto.sh && ./proto.sh`
6. Update `version` and `dispatchSeed` to latest version
7. Run with `npm run dev` or `npm start`
8. or with **pm2**:
   - `npm install pm2 -g ` 
   - `pm2 install pm2-logrotate`
   - `pm2 start npm --name "hotfix-ts" -- start`
9.  Enjoy, Don't forget match with official game version & dispatchSeed.