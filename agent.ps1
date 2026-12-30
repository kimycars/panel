# Agente del panel: teclas, volumen del sistema y lo que suena ahora.
# Protocolo por stdin/stdout, una línea por orden: "id|orden|argumento" -> "id|json".
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class Teclas {
  [DllImport("user32.dll")] public static extern void keybd_event(byte v, byte s, uint f, UIntPtr e);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}
[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioEndpointVolume {
  int f(); int g(); int h(); int i();
  int SetMasterVolumeLevelScalar(float level, Guid ctx);
  int j();
  int GetMasterVolumeLevelScalar(out float level);
  int k(); int l(); int m(); int n();
  int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, Guid ctx);
  int GetMute(out bool mute);
}
[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice { int Activate(ref Guid id, int clsCtx, IntPtr p, [MarshalAs(UnmanagedType.IUnknown)] out object o); }
[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator { int f(); int GetDefaultAudioEndpoint(int flow, int role, out IMMDevice d); }
[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumeratorCom { }
public static class Audio {
  static IAudioEndpointVolume Vol() {
    var e = new MMDeviceEnumeratorCom() as IMMDeviceEnumerator;
    IMMDevice d; e.GetDefaultAudioEndpoint(0, 1, out d);
    Guid iid = typeof(IAudioEndpointVolume).GUID; object o;
    d.Activate(ref iid, 23, IntPtr.Zero, out o);
    return o as IAudioEndpointVolume;
  }
  public static float Get() { float v; Vol().GetMasterVolumeLevelScalar(out v); return v; }
  public static void Set(float v) { Vol().SetMasterVolumeLevelScalar(v, Guid.Empty); }
  public static bool Muted() { bool m; Vol().GetMute(out m); return m; }
  public static void Mute(bool m) { Vol().SetMute(m, Guid.Empty); }
}
'@

Add-Type -Path (Join-Path $PSScriptRoot 'audio.cs')
Add-Type -AssemblyName System.Drawing
$iconos = @{}

# Apps con sonido, agrupadas por proceso (Chrome abre varias sesiones). Nombre legible e icono del .exe.
function Apps {
  $grupos = @{}
  foreach ($s in [Panel.Audio2]::Apps()) {
    if ($s.pid -eq 0) { $clave = 'sistema'; $nombre = 'Sonidos del sistema'; $ruta = $null }
    else {
      $p = Get-Process -Id $s.pid -ErrorAction SilentlyContinue
      if (-not $p) { continue }
      $clave = $p.ProcessName; $ruta = $p.Path
      $nombre = if ($p.MainModule.FileVersionInfo.FileDescription) { $p.MainModule.FileVersionInfo.FileDescription } else { $p.ProcessName }
    }
    if (-not $grupos[$clave]) {
      if ($ruta -and -not $iconos.ContainsKey($clave)) {
        try {
          $ico = [Drawing.Icon]::ExtractAssociatedIcon($ruta); $bmp = $ico.ToBitmap(); $ms = New-Object IO.MemoryStream
          $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png); $iconos[$clave] = [Convert]::ToBase64String($ms.ToArray())
        } catch { $iconos[$clave] = '' }
      }
      $grupos[$clave] = @{ id = $clave; nombre = $nombre; vol = [math]::Round($s.vol * 100); mute = $s.mute; pids = @(); icono = $iconos[$clave] }
    }
    if ($grupos[$clave].pids -notcontains $s.pid) { $grupos[$clave].pids += [int]$s.pid }
  }
  @($grupos.Values | Sort-Object { $_.id -eq 'sistema' }, nombre)
}

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Await($op, [Type]$type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(3000) | Out-Null; $t.Result }
$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType = WindowsRuntime]
$mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])
$lastKey = ''

# Un GIF en bucle de una web (p. ej. un vídeo de un segundo en un post de X) también se anuncia como reproductor.
# Se descartan las sesiones que duran menos de 10 s y se usa la siguiente que sí sea música o vídeo.
function Sesion-Valida($x) {
  if (-not $x) { return $false }
  $t = $x.GetTimelineProperties(); $d = ($t.EndTime - $t.StartTime).TotalSeconds
  return ($d -le 0 -or $d -ge 10)
}
function Sesion {
  $s = $mgr.GetCurrentSession()
  if (-not (Sesion-Valida $s)) { $s = @($mgr.GetSessions()) | Where-Object { Sesion-Valida $_ } | Select-Object -First 1 }
  return $s
}
function Media {
  $s = Sesion
  if (-not $s) { return @{ hay = $false } }
  $p = Await ($s.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
  $tl = $s.GetTimelineProperties()
  $pb = $s.GetPlaybackInfo()
  $key = "$($p.Title)|$($p.Artist)"
  $cover = $null
  if ($key -ne $script:lastKey) {
    $script:lastKey = $key
    if ($p.Thumbnail) {
      try {
        $st = Await ($p.Thumbnail.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
        $net = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($st)
        $ms = New-Object IO.MemoryStream; $net.CopyTo($ms)
        $cover = [Convert]::ToBase64String($ms.ToArray())
      } catch { $cover = '' }
    } else { $cover = '' }
  }
  @{
    hay = $true; titulo = $p.Title; artista = $p.Artist; album = $p.AlbumTitle
    app = $s.SourceAppUserModelId; sonando = ($pb.PlaybackStatus.ToString() -eq 'Playing')
    pos = $tl.Position.TotalSeconds; dur = ($tl.EndTime - $tl.StartTime).TotalSeconds
    medido = $tl.LastUpdatedTime.ToUnixTimeMilliseconds(); clave = $key; cover = $cover
  }
}

# Windows solo deja traer ventanas al frente al proceso que recibió la última pulsación: Alt da ese permiso.
# Alt suelto abriría el menú de la app que está delante (Archivo, Editar...), así que dentro va una tecla sin función (0xE8).
function Permiso-Frente {
  foreach ($k in @(0x12, 0), @(0xE8, 0), @(0xE8, 2), @(0x12, 2)) { [Teclas]::keybd_event($k[0], 0, $k[1], [UIntPtr]::Zero) }
}
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line) { break }
  $id, $cmd, $arg = $line.Split('|', 3)
  try {
    switch ($cmd) {
      'key' {
        $codes = $arg.Split(',') | ForEach-Object { [byte]$_ }
        foreach ($c in $codes) { [Teclas]::keybd_event($c, 0, 0, [UIntPtr]::Zero) }
        [array]::Reverse($codes); foreach ($c in $codes) { [Teclas]::keybd_event($c, 0, 2, [UIntPtr]::Zero) }
        $r = @{ ok = $true }
      }
      'open' {
        Permiso-Frente
        $antes = [Teclas]::GetForegroundWindow()
        if ($arg -like 'cmd:*') { Start-Process cmd.exe -ArgumentList '/c', $arg.Substring(4) -WindowStyle Hidden }
        elseif ($arg -like 'shell:*') { Start-Process explorer.exe $arg }
        else {
          # Documentos, Escritorio o Descargas pueden no estar en la carpeta de usuario (OneDrive, otro disco):
          # si la ruta no existe, se busca dónde las tiene Windows de verdad.
          if ($arg -match '^[A-Za-z]:[\\/]' -and -not (Test-Path -LiteralPath $arg)) {
            $sf = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Shell Folders' -ErrorAction SilentlyContinue
            $real = @{ documents = [Environment]::GetFolderPath('MyDocuments'); desktop = [Environment]::GetFolderPath('Desktop')
                       downloads = $sf.'{374DE290-123F-4565-9164-39C4925E467B}' }[(Split-Path $arg -Leaf).ToLower()]
            if ($real -and (Test-Path -LiteralPath $real)) { $arg = $real }
          }
          Start-Process $arg
        }
        for ($i = 0; $i -lt 20; $i++) {
          Start-Sleep -Milliseconds 150
          $h = [Teclas]::GetForegroundWindow()
          if ($h -ne $antes) { break }
        }
        $r = @{ ok = $true }
      }
      'ctl' {
        # Play, siguiente y anterior van a la misma sesión que enseña el panel, no a la que Windows elija con la tecla multimedia.
        $s = Sesion
        if (-not $s) { $r = @{ error = 'sin reproductor' } }
        else {
          $op = @{ playpause = 'TryTogglePlayPauseAsync'; next = 'TrySkipNextAsync'; prev = 'TrySkipPreviousAsync' }[$arg]
          $r = @{ ok = (Await ($s.$op()) ([bool])) }
        }
      }
      'toggle' {
        $nombre, $ruta = $arg.Split('|', 2)
        $p = Get-Process -Name $nombre -ErrorAction SilentlyContinue
        if ($p) { $p | Stop-Process -Force; $r = @{ abierto = $false } }
        else {
          Permiso-Frente
          Start-Process $ruta; $r = @{ abierto = $true }
        }
      }
      'audio' {
        $mic = [Panel.Audio2]::HayMic()
        $r = @{ salidas = @([Panel.Audio2]::Salidas() | ForEach-Object { @{ id = $_.id; nombre = $_.nombre; actual = $_.actual } })
                entradas = @([Panel.Audio2]::Entradas() | ForEach-Object { @{ id = $_.id; nombre = $_.nombre; actual = $_.actual } })
                mic = $mic; micMute = $(if ($mic) { [Panel.Audio2]::MicMuted() } else { $false }); apps = @(Apps) }
      }
      'usar' { [Panel.Audio2]::Usar($arg); $r = @{ ok = $true } }
      'micmute' { $r = @{ micMute = [Panel.Audio2]::MicToggle() } }
      'setapp' {
        # "pid,pid|volumen 0-100 o vacío|mute 0/1 o vacío"
        $pids, $v, $m = $arg.Split('|')
        [Panel.Audio2]::Fijar([uint32[]]($pids.Split(',')), $(if ($v -ne '') { [float]$v / 100 } else { -1 }), $(if ($m -ne '') { [int]$m } else { -1 }))
        $r = @{ ok = $true }
      }
      'vol' { $r = @{ vol = [math]::Round([Audio]::Get() * 100); mute = [Audio]::Muted() } }
      'setvol' { [Audio]::Set([float]$arg / 100); if ([Audio]::Muted()) { [Audio]::Mute($false) }; $r = @{ ok = $true } }
      'mute' { [Audio]::Mute(-not [Audio]::Muted()); $r = @{ mute = [Audio]::Muted() } }
      'media' { $r = Media }
      'net' {
        $st = Get-NetAdapterStatistics -ErrorAction SilentlyContinue | Where-Object { $_.ReceivedBytes -gt 0 }
        $r = @{ rx = [double](($st | Measure-Object ReceivedBytes -Sum).Sum); tx = [double](($st | Measure-Object SentBytes -Sum).Sum) }
      }
      'seek' {
        $s = $mgr.GetCurrentSession()
        $ok = $false
        if ($s) { $ok = Await ($s.TryChangePlaybackPositionAsync([long]([double]$arg * 10000000))) ([bool]) }
        $r = @{ ok = $ok }
      }
      default { $r = @{ error = 'orden desconocida' } }
    }
  } catch { $r = @{ error = $_.Exception.Message } }
  [Console]::Out.WriteLine("$id|" + ($r | ConvertTo-Json -Compress))
  [Console]::Out.Flush()
}
