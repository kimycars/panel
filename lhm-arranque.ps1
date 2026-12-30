# Se ejecuta una vez como administrador: hace que LibreHardwareMonitor arranque con Windows con permisos
# de administrador (los necesita para leer la temperatura de la CPU) y lo lanza ahora.
$exe = Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Packages\LibreHardwareMonitor.LibreHardwareMonitor_Microsoft.Winget.Source_8wekyb3d8bbwe\LibreHardwareMonitor.exe'
$accion = New-ScheduledTaskAction -Execute $exe -WorkingDirectory (Split-Path $exe)
$inicio = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$quien = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Highest
$ajustes = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit 0
Register-ScheduledTask -TaskName 'Panel iPad - LibreHardwareMonitor' -Action $accion -Trigger $inicio -Principal $quien -Settings $ajustes -Force | Out-Null
Start-ScheduledTask -TaskName 'Panel iPad - LibreHardwareMonitor'
