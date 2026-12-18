@echo off
setlocal
cd /d "%~dp0frontend"
set NEXT_PUBLIC_USE_MOCK=true
set NEXT_TELEMETRY_DISABLED=1
set BMC_FAST_DEMO=1
curl.exe -fsS --max-time 5 http://127.0.0.1:3100/login 2>nul | findstr /i "BMC" >nul
if not errorlevel 1 (
  start "" http://127.0.0.1:3100/login
  exit /b 0
)
node -e "const fs=require('fs'),stamp=fs.statSync('.next-demo/BUILD_ID',{throwIfNoEntry:false});function changed(p){const f=fs.statSync(p);return f.mtimeMs>stamp.mtimeMs||(f.isDirectory()&&fs.readdirSync(p).some(n=>changed(p+'/'+n)))}if(!stamp||['src','public','next.config.mjs','package.json','package-lock.json','tailwind.config.ts','.env.local'].filter(p=>fs.existsSync(p)).some(changed))process.exit(1)"
if errorlevel 1 (
  echo Building updated BMC demo...
  call npm.cmd run build
  if errorlevel 1 goto failed
)
echo Open http://127.0.0.1:3100/login when Next.js is ready.
echo Keep this window open while using the demo.
call npm.cmd run start -- -H 127.0.0.1 -p 3100
if not errorlevel 1 exit /b 0
:failed
pause
