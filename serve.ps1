# Local development preview server for sdragonex.github.io
# Builds the site via Node.js (scripts/build.mjs) and serves it on port 3000

$nodeModules = Join-Path $PSScriptRoot "node_modules"
if (-not (Test-Path $nodeModules)) {
    Write-Host "Installing npm dependencies..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "==========================================================" -ForegroundColor Green
Write-Host " Spoustim lokalni Node dev server..." -ForegroundColor Green
Write-Host " Web bude dostupny na: http://127.0.0.1:3000/" -ForegroundColor Yellow
Write-Host " Ukoncit muzete stiskem Ctrl+C" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Green

npm run dev
