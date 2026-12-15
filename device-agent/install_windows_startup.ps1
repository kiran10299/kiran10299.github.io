# Dost.ai OS — Silent Windows Startup Installer (PowerShell 5.1)
# Stores your email + Sync Passphrase strictly in local %APPDATA%\DostAiAgent\config.json
# Never writes any secret inside the git repository.

$ErrorActionPreference = 'Stop'

$Email = Read-Host "Account Email [default: kiran10299@gmail.com]"
if ([string]::IsNullOrWhiteSpace($Email)) { $Email = "kiran10299@gmail.com" }

$PassSecure = Read-Host "Private Sync Passphrase (must match Dost.ai Plugins -> Multi-Device Fleet)" -AsSecureString
$Bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($PassSecure)
$Passphrase = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($Bstr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Bstr)

if ([string]::IsNullOrWhiteSpace($Passphrase)) {
    Write-Error "Sync Passphrase cannot be empty."
    exit 1
}

$DefaultName = $env:COMPUTERNAME
$DeviceName = Read-Host "Device Name [default: $DefaultName]"
if ([string]::IsNullOrWhiteSpace($DeviceName)) { $DeviceName = $DefaultName }

$ConfigDir = Join-Path $env:APPDATA "DostAiAgent"
New-Item -ItemType Directory -Force -Path $ConfigDir | Out-Null
$ConfigPath = Join-Path $ConfigDir "config.json"

@{
    email = $Email.Trim().ToLower()
    passphrase = $Passphrase.Trim()
    name = $DeviceName.Trim()
    role = "pc"
} | ConvertTo-Json | Set-Content -Path $ConfigPath -Encoding UTF8

$AgentPath = Join-Path $PSScriptRoot "dost_device_agent.py"
$PyW = (Get-Command pythonw.exe -ErrorAction SilentlyContinue).Source
if (-not $PyW) { $PyW = (Get-Command python.exe -ErrorAction Stop).Source }

$Action = New-ScheduledTaskAction -Execute $PyW -Argument "`"$AgentPath`""
$Trigger = New-ScheduledTaskTrigger -AtLogOn
$Principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)

Register-ScheduledTask -TaskName "DostAiDeviceAgent" -Action $Action -Trigger $Trigger -Principal $Principal -Settings $Settings -Force | Out-Null
Start-ScheduledTask -TaskName "DostAiDeviceAgent"

Write-Host "✅ Installed & started background DostAiDeviceAgent for $Email ($DeviceName)!" -ForegroundColor Green
Write-Host "   Config stored locally at: $ConfigPath"
