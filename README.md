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
3. rename .env.example to .env
4. Get your Github Personal Access Token (PAT) and put on .env
5. Place your `.proto` files in the /proto folder 
6. Compile proto:
- Windows: Run `proto.bat`
- Linux/Mac: `chmod +x proto.sh && ./proto.sh`
7. Update `version` and `dispatchSeed` to latest version
8. Run with `npm run dev` or `npm start`
9. or with **pm2**:
   - `npm install pm2 -g ` 
   - `pm2 install pm2-logrotate`
   - `pm2 start "npx tsx src/index.ts" --name hotfix-ts`
   - `pm2 startup && pm2 save`
10.  Enjoy, Don't forget match with official game version & dispatchSeed.