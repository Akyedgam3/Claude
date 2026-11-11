# FiveM Arabic vRP 2 - one-click setup + start (Windows)
# Messages are ASCII on purpose: the Windows console does not render Arabic well.

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$MariaDbVersion = "11.4.4"
$DbName = "vrp"
$DbPort = 3306

$Root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $Root
$Cache = Join-Path $Root ".cache"
[IO.Directory]::CreateDirectory($Cache) | Out-Null

function Step($msg) { Write-Host ""; Write-Host "==> $msg" -ForegroundColor Cyan }
function Warn($msg) { Write-Host "[!] $msg" -ForegroundColor Yellow }

function Download($url, $file) {
  Write-Host "    downloading $url"
  Invoke-WebRequest -Uri $url -OutFile $file -UseBasicParsing
}

# robocopy treats paths literally (resource folders contain [ ] characters)
function CopyDir($src, $dst) {
  & robocopy $src $dst /E /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "copy failed: $src -> $dst" }
  $global:LASTEXITCODE = 0
}

# MariaDB ships its tools under mariadb* names (newer) or mysql* names (older)
function FindExe($dir, $names) {
  foreach ($name in $names) {
    $path = Join-Path $dir $name
    if (Test-Path -LiteralPath $path) { return $path }
  }
  return $null
}

function PortOpen($port) {
  $client = New-Object Net.Sockets.TcpClient
  try { $client.Connect("127.0.0.1", $port); return $true }
  catch { return $false }
  finally { $client.Close() }
}

# ---------------------------------------------------------------- FXServer
$FxExe = Join-Path $Root "server\FXServer.exe"
if (-not (Test-Path -LiteralPath $FxExe)) {
  Step "Downloading FXServer (recommended build)"
  $info = Invoke-RestMethod -Uri "https://changelogs-live.fivem.net/api/changelog/versions/win32/server" -UseBasicParsing
  $url = $info.recommended_download
  if (-not $url) { $url = $info.latest_download }
  if (-not $url) { throw "could not resolve the FXServer download url" }

  $serverDir = Join-Path $Root "server"
  [IO.Directory]::CreateDirectory($serverDir) | Out-Null

  if ($url -like "*.zip") {
    $archive = Join-Path $Cache "server.zip"
    Download $url $archive
    Expand-Archive -LiteralPath $archive -DestinationPath $serverDir -Force
  } else {
    $archive = Join-Path $Cache "server.7z"
    $sevenZip = Join-Path $Cache "7zr.exe"
    Download $url $archive
    if (-not (Test-Path -LiteralPath $sevenZip)) { Download "https://www.7-zip.org/a/7zr.exe" $sevenZip }
    & $sevenZip x $archive "-o$serverDir" -y | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "failed to extract server.7z" }
  }
  if (-not (Test-Path -LiteralPath $FxExe)) { throw "FXServer.exe not found after extraction" }
}

# ------------------------------------------------- default cfx resources
$CfxDir = Join-Path $Root "resources\[cfx-default]"
if (-not (Test-Path -LiteralPath (Join-Path $CfxDir "[managers]\spawnmanager\fxmanifest.lua"))) {
  Step "Downloading default resources (mapmanager, spawnmanager, ...)"
  $zip = Join-Path $Cache "cfx-server-data.zip"
  $tmp = Join-Path $Cache "cfx-server-data"
  Download "https://github.com/citizenfx/cfx-server-data/archive/refs/heads/master.zip" $zip
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
  Expand-Archive -LiteralPath $zip -DestinationPath $tmp -Force
  $src = Join-Path $tmp "cfx-server-data-master\resources"
  CopyDir (Join-Path $src "[managers]") (Join-Path $CfxDir "[managers]")
  CopyDir (Join-Path $src "[gamemodes]") (Join-Path $CfxDir "[gamemodes]")
  CopyDir (Join-Path $src "[system]\baseevents") (Join-Path $CfxDir "[system]\baseevents")
}

# ------------------------------------------------------------- oxmysql
$OxDir = Join-Path $Root "resources\[standalone]\oxmysql"
if (-not (Test-Path -LiteralPath (Join-Path $OxDir "fxmanifest.lua"))) {
  Step "Downloading oxmysql"
  $zip = Join-Path $Cache "oxmysql.zip"
  $tmp = Join-Path $Cache "oxmysql"
  Download "https://github.com/CommunityOx/oxmysql/releases/latest/download/oxmysql.zip" $zip
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
  Expand-Archive -LiteralPath $zip -DestinationPath $tmp -Force
  CopyDir (Join-Path $tmp "oxmysql") $OxDir
}

# ------------------------------------------------------------ database
$MariaDir = Join-Path $Root "mariadb"
$MariaBin = Join-Path $MariaDir "bin"

if (PortOpen $DbPort) {
  Step "A MySQL/MariaDB server is already running on port $DbPort (using it)"
} else {
  if (-not (FindExe $MariaBin @("mariadbd.exe", "mysqld.exe"))) {
    Step "Downloading portable MariaDB $MariaDbVersion"
    $zip = Join-Path $Cache "mariadb.zip"
    $tmp = Join-Path $Cache "mariadb"
    try {
      Download "https://archive.mariadb.org/mariadb-$MariaDbVersion/winx64-packages/mariadb-$MariaDbVersion-winx64.zip" $zip
      if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
      Expand-Archive -LiteralPath $zip -DestinationPath $tmp -Force
      CopyDir (Join-Path $tmp "mariadb-$MariaDbVersion-winx64") $MariaDir
    } catch {
      Warn "MariaDB download failed: $($_.Exception.Message)"
      Warn "Install XAMPP (https://www.apachefriends.org), start MySQL from its control panel, then run start.bat again."
      exit 1
    }
  }

  $dataDir = Join-Path $MariaDir "data"
  if (-not (Test-Path -LiteralPath (Join-Path $dataDir "mysql"))) {
    Step "Initializing the database files"
    $installDb = FindExe $MariaBin @("mariadb-install-db.exe", "mysql_install_db.exe")
    if (-not $installDb) { throw "mariadb-install-db.exe not found in $MariaBin" }
    & $installDb "--datadir=$dataDir" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "database initialization failed" }
  }

  Step "Starting MariaDB"
  $daemon = FindExe $MariaBin @("mariadbd.exe", "mysqld.exe")
  if (-not $daemon) { throw "mariadbd.exe not found in $MariaBin" }
  Start-Process -FilePath $daemon -WindowStyle Minimized -ArgumentList @(
    "--no-defaults", "--datadir=`"$dataDir`"", "--port=$DbPort", "--bind-address=127.0.0.1",
    "--character-set-server=utf8mb4", "--collation-server=utf8mb4_unicode_ci", "--console")

  $ready = $false
  foreach ($i in 1..30) { if (PortOpen $DbPort) { $ready = $true; break }; Start-Sleep -Seconds 1 }
  if (-not $ready) { throw "MariaDB did not start (port $DbPort)" }
}

# create the database if a client is available
$client = FindExe $MariaBin @("mariadb.exe", "mysql.exe")
if (-not $client) { $client = FindExe "C:\xampp\mysql\bin" @("mysql.exe", "mariadb.exe") }
if ($client) {
  & $client "-uroot" "-h127.0.0.1" "-P$DbPort" "-e" "CREATE DATABASE IF NOT EXISTS $DbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
  if ($LASTEXITCODE -ne 0) {
    Warn "Could not create the '$DbName' database with root and an empty password."
    Warn "Create it yourself and update mysql_connection_string in server.cfg."
  }
} else {
  Warn "No mysql client found: make sure a database named '$DbName' exists (see README)."
}

# ------------------------------------------------------------- license
$LicenseFile = Join-Path $Root "license.cfg"
if (-not (Test-Path -LiteralPath $LicenseFile)) {
  Step "License key needed (free): https://portal.cfx.re -> Server Keys -> Generate"
  $key = (Read-Host "Paste your license key (cfxk_...)").Trim()
  if (-not $key) { throw "no license key entered" }
  [IO.File]::WriteAllText($LicenseFile, "sv_licenseKey `"$key`"`r`n")
}

# --------------------------------------------------------------- start
Step "Starting the server - connect from FiveM with F8: connect localhost"
& $FxExe "+set" "onesync" "on" "+exec" "server.cfg"
