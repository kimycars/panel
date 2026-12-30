# Builds Panel-Windows.exe: a self-extracting installer made with IExpress (included in Windows).
# The exe carries a zip of the panel and setup.cmd, which unpacks it and runs Instalar.cmd.
# Usage: powershell -ExecutionPolicy Bypass -File instalador\crear-exe.ps1   (output in instalador\salida)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot -Parent
$salida = Join-Path $PSScriptRoot 'salida'
$obra = Join-Path $env:TEMP 'panel-exe-obra'
Remove-Item $obra -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $obra, $salida | Out-Null

# Only what the installed panel needs: no build tools, no design sources, no Android sources. CLAUDE.md goes in, so Claude Code understands the panel when the user asks it for changes.
git -C $raiz archive --format=zip -o (Join-Path $obra 'panel.zip') HEAD -- . ':!versiones' ':!android' ':!instalador' ':!.claude'
if ($LASTEXITCODE -ne 0) { throw 'git archive failed' }
Copy-Item (Join-Path $PSScriptRoot 'setup.cmd') $obra

$exe = Join-Path $salida 'Panel-Windows.exe'
$sed = @"
[Version]
Class=IEXPRESS
SEDVersion=3
[Options]
PackagePurpose=InstallApp
ShowInstallProgramWindow=0
HideExtractAnimation=1
UseLongFileName=1
InsideCompressed=0
CAB_FixedSize=0
CAB_ResvCodeSigning=0
RebootMode=N
InstallPrompt=
DisplayLicense=
FinishMessage=
TargetName=$exe
FriendlyName=Panel
AppLaunched=cmd /c setup.cmd
PostInstallCmd=<None>
AdminQuietInstCmd=
UserQuietInstCmd=
SourceFiles=SourceFiles
[Strings]
FILE0="panel.zip"
FILE1="setup.cmd"
[SourceFiles]
SourceFiles0=$obra\
[SourceFiles0]
%FILE0%=
%FILE1%=
"@
$fsed = Join-Path $obra 'panel.sed'
Set-Content $fsed $sed -Encoding ASCII
Start-Process iexpress.exe -ArgumentList '/N', '/Q', $fsed -Wait
if (-not (Test-Path $exe)) { throw 'IExpress did not create the exe' }
Write-Host "Done: $exe"
