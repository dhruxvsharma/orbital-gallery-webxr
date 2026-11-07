$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'node_modules'))) {
    Write-Host 'Installing prototype dependencies...'
    npm install
}

Write-Host 'Starting Orbital Gallery...'
Write-Host 'Open the Local URL shown below in Chrome or Edge.'
npm run dev -- --host 0.0.0.0
