# GPU de cualquier marca (AMD, Intel, NVIDIA) en Windows, con los contadores de rendimiento del sistema.
# El servidor lo usa cuando no hay nvidia-smi. Escribe una línea JSON cada 2 s: uso, memoria de vídeo y nombre.
# La temperatura no está en estos contadores: la añade el servidor si LibreHardwareMonitor está abierto.
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
# La tarjeta principal es la que tiene más memoria propia (la dedicada gana a la integrada).
$clase = 'HKLM:\SYSTEM\CurrentControlSet\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}\0*'
$tarjeta = Get-ItemProperty $clase | Where-Object { $_.DriverDesc } |
  Sort-Object { [double]($_.'HardwareInformation.qwMemorySize' + 0) } -Descending | Select-Object -First 1
$nombre = if ($tarjeta) { $tarjeta.DriverDesc } else { (Get-CimInstance Win32_VideoController | Select-Object -First 1).Name }
$total = if ($tarjeta -and $tarjeta.'HardwareInformation.qwMemorySize') { [math]::Round([double]$tarjeta.'HardwareInformation.qwMemorySize' / 1MB) } else { $null }
while ($true) {
  $c = Get-Counter '\GPU Engine(*engtype_3D)\Utilization Percentage', '\GPU Adapter Memory(*)\Dedicated Usage'
  if ($c) {
    $uso = ($c.CounterSamples | Where-Object { $_.Path -like '*engine*' } | Measure-Object CookedValue -Sum).Sum
    $mem = ($c.CounterSamples | Where-Object { $_.Path -like '*adapter memory*' } | Measure-Object CookedValue -Maximum).Maximum
    $o = @{ nombre = $nombre; uso = [math]::Min(100, [math]::Round($uso)); vram = [math]::Round($mem / 1MB); vramTotal = $total }
    [Console]::Out.WriteLine(($o | ConvertTo-Json -Compress)); [Console]::Out.Flush()
  }
  Start-Sleep -Milliseconds 1000
}
