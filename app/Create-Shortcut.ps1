$ErrorActionPreference = 'Stop'
$hudWorkspace = Split-Path -Parent $PSScriptRoot
$hudStartScript = Join-Path $PSScriptRoot 'Start-HUD.vbs'
if (!(Test-Path -LiteralPath $hudStartScript)) { throw 'Start-HUD.vbs fehlt im aktuellen Quellcodeordner.' }
$hudShell = New-Object -ComObject WScript.Shell
$hudShortcut = $hudShell.CreateShortcut((Join-Path $hudWorkspace 'SCDDB starten.lnk'))
$hudShortcut.TargetPath = Join-Path $env:WINDIR 'System32/wscript.exe'
$hudShortcut.Arguments = '"' + $hudStartScript + '"'
$hudShortcut.WorkingDirectory = $PSScriptRoot
$hudShortcut.Description = 'SCDDB – www.Projekt1492.de'
$hudShortcut.IconLocation = Join-Path $PSScriptRoot 'public/branding/scddb.ico'
$hudShortcut.Save()
Write-Output 'SCDDB starten.lnk wurde im uebergeordneten Ordner erstellt.'
