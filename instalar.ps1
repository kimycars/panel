# Instalador del panel para Windows. Lo lanza Instalar.cmd con doble clic.
# 1. Copia el panel a %LOCALAPPDATA%\Panel (los ajustes y el código de acceso de una instalación anterior se conservan).
# 2. Si no hay Node.js, descarga la versión LTS oficial de nodejs.org dentro de esa carpeta (no toca el sistema).
# 3. Conecta Claude Code y el arranque con Windows (configurar.js).
# 4. Arranca el panel y abre en el navegador la página con el código QR para la tablet.
$ErrorActionPreference = 'Stop'
# Mensajes en español si Windows está en español; si no, en inglés.
$es = (Get-Culture).Name -like 'es*'
function M($esp, $eng) { if ($es) { $esp } else { $eng } }
$origen = $PSScriptRoot
$destino = Join-Path $env:LOCALAPPDATA 'Panel'
Write-Host (M "Instalando el panel en $destino" "Installing the panel in $destino") -ForegroundColor Cyan

# Si ya estaba en marcha, se para para poder copiar encima (el servidor apunta su número de proceso en panel.pid).
function Stop-Panel {
  $fpid = Join-Path $destino 'panel.pid'
  if (Test-Path $fpid) {
    $p = Get-Process -Id ([int](Get-Content $fpid -Raw)) -ErrorAction SilentlyContinue
    if ($p -and $p.ProcessName -eq 'node') { Stop-Process -Id $p.Id -Force; Start-Sleep -Milliseconds 500 }
  }
}
Stop-Panel

New-Item -ItemType Directory -Force $destino | Out-Null
if ($origen -ne $destino) {
  robocopy $origen $destino /E /XD .git node /XF config.json token.txt panel.pid *.log *.bak /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw (M 'No se han podido copiar los ficheros.' 'Could not copy the files.') }
}

# Node.js: el del sistema si existe; si no, uno propio dentro de la carpeta del panel.
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
$propio = Join-Path $destino 'node\node.exe'
if (-not $node -and (Test-Path $propio)) { $node = $propio }
if (-not $node) {
  Write-Host (M 'No hay Node.js: descargando la versión LTS de nodejs.org...' 'Node.js not found: downloading the LTS version from nodejs.org...')
  $lts = (Invoke-RestMethod 'https://nodejs.org/dist/index.json' | Where-Object { $_.lts } | Select-Object -First 1).version
  $zip = Join-Path $env:TEMP "node-$lts.zip"
  Invoke-WebRequest "https://nodejs.org/dist/$lts/node-$lts-win-x64.zip" -OutFile $zip
  $tmp = Join-Path $env:TEMP "node-$lts"
  Expand-Archive $zip $tmp -Force
  Move-Item (Join-Path $tmp "node-$lts-win-x64") (Join-Path $destino 'node') -Force
  Remove-Item $zip, $tmp -Recurse -Force -ErrorAction SilentlyContinue
  $node = $propio
}
Write-Host "Node.js: $node"

& $node (Join-Path $destino 'configurar.js')
if ($LASTEXITCODE -ne 0) { throw (M 'No se han podido conectar los agentes.' 'Could not connect the agents.') }

# Arranca sin ventana y espera a que el código de acceso exista.
Start-Process -FilePath $node -ArgumentList 'server.js' -WorkingDirectory $destino -WindowStyle Hidden
$token = Join-Path $destino 'token.txt'
for ($i = 0; $i -lt 40 -and -not (Test-Path $token); $i++) { Start-Sleep -Milliseconds 250 }
$puerto = (Get-Content (Join-Path $destino 'config.json') -Raw | ConvertFrom-Json).puerto
Start-Sleep -Seconds 1
Start-Process "http://localhost:$puerto/conectar.html?t=$((Get-Content $token -Raw).Trim())"
Write-Host (M 'Listo. Se ha abierto en el navegador la página para conectar la tablet.' 'Done. The page to connect your tablet is open in the browser.') -ForegroundColor Green
Write-Host (M "Para desinstalar: Desinstalar.cmd en $destino" "To uninstall: Desinstalar.cmd in $destino")
