# Registers a silent Windows Startup launcher and starts the detached theme watcher immediately.
$ErrorActionPreference = 'Stop'
$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeExe = (Get-Command node).Source
$watchScript = Join-Path $projectDir 'watch-theme.mjs'
$startupVbs = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup\Antigravity-Sunlit-Starlight.vbs'

$vbs = @"
Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "$projectDir"
WshShell.Run """$nodeExe"" ""$watchScript""", 0, False
"@

Set-Content -Path $startupVbs -Value $vbs -Encoding UTF8
Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = "wscript.exe `"$startupVbs`"" } | Out-Null
Write-Host "Installed auto-start at: $startupVbs" -ForegroundColor Green
Write-Host "Detached watcher started in the background." -ForegroundColor Cyan
