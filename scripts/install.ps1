# iwr https://raw.githubusercontent.com/YOUR_USERNAME/readme-now/main/scripts/install.ps1 | iex
$ErrorActionPreference = 'Stop'

$REPO        = 'YOUR_USERNAME/readme-now'
$INSTALL_DIR = "$env:LOCALAPPDATA\Programs\readme-now"

# Fetch latest release tag
Write-Host 'Fetching latest release...'
$latest = (Invoke-RestMethod "https://api.github.com/repos/$REPO/releases/latest").tag_name

if (-not $latest) {
  Write-Error "Could not determine latest release. Check https://github.com/$REPO/releases"
  exit 1
}

# Detect arch
$arch = if ([System.Environment]::Is64BitOperatingSystem) { 'x64' } else { 'x86' }
$url  = "https://github.com/$REPO/releases/download/$latest/readme-now-win-$arch.exe"

Write-Host "Downloading readme-now $latest for Windows/$arch..."

New-Item -ItemType Directory -Force -Path $INSTALL_DIR | Out-Null
$dest = "$INSTALL_DIR\readme-now.exe"
Invoke-WebRequest -Uri $url -OutFile $dest

# Add install dir to user PATH if not already present
$userPath = [Environment]::GetEnvironmentVariable('PATH', 'User')
if ($userPath -notlike "*$INSTALL_DIR*") {
  [Environment]::SetEnvironmentVariable('PATH', "$userPath;$INSTALL_DIR", 'User')
  Write-Host "Added $INSTALL_DIR to PATH  (restart your terminal to apply)"
}

Write-Host ""
Write-Host "OK  Installed readme-now $latest -> $dest"
Write-Host "    Run: readme-now --help"
