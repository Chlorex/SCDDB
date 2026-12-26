param([Parameter(Mandatory=$true)][string]$OutputDirectory)
$ErrorActionPreference='Stop'
$scVersionRoot=Split-Path -Parent $PSScriptRoot
$scVersion=(Get-Content -LiteralPath (Join-Path $scVersionRoot 'app/package.json') -Raw | ConvertFrom-Json).version
if($scVersion -notmatch '^\d+\.\d+\.\d+(?:\.\d+)?(?:-[A-Za-z0-9.-]+)?(?:\+[A-Za-z0-9.-]+)?$'){throw 'Invalid application version'}
$scParts=@(($scVersion -split '[-+]')[0] -split '\.')
while($scParts.Count -lt 4){$scParts+='0'}
foreach($scPart in $scParts){if([int]$scPart -gt 65535){throw 'Windows version component too large'}}
$scWindowsVersion=$scParts -join '.'
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$scVersionFile=Join-Path $OutputDirectory 'Version.cs'
$scManifest=Join-Path $OutputDirectory 'app.manifest'
[IO.File]::WriteAllText($scVersionFile,('namespace SCDDB { internal static class BuildVersion { internal const string Value="'+$scVersion+'"; internal const string Windows="'+$scWindowsVersion+'"; } }'))
[IO.File]::WriteAllText($scManifest,[IO.File]::ReadAllText((Join-Path $scVersionRoot 'app/desktop/app.manifest')).Replace('__SCDDB_WINDOWS_VERSION__',$scWindowsVersion))
[PSCustomObject]@{Source=$scVersionFile;Manifest=$scManifest}
