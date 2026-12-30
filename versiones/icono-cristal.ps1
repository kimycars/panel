# Genera el icono de la app web (public/icons/app-180.png y app-512.png). Se lanza a mano si cambia el diseño.
Add-Type -AssemblyName System.Drawing
function RoundRect($x, $y, $w, $h, $r) {
  $p = New-Object Drawing.Drawing2D.GraphicsPath
  $p.AddArc($x, $y, 2 * $r, 2 * $r, 180, 90); $p.AddArc($x + $w - 2 * $r, $y, 2 * $r, 2 * $r, 270, 90)
  $p.AddArc($x + $w - 2 * $r, $y + $h - 2 * $r, 2 * $r, 2 * $r, 0, 90); $p.AddArc($x, $y + $h - 2 * $r, 2 * $r, 2 * $r, 90, 90)
  $p.CloseFigure(); $p
}
foreach ($S in 180, 512) {
  $bmp = New-Object Drawing.Bitmap $S, $S
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $bg = New-Object Drawing.Drawing2D.LinearGradientBrush ([Drawing.Point]::new(0, 0)), ([Drawing.Point]::new($S, $S)), ([Drawing.Color]::FromArgb(255, 16, 78, 94)), ([Drawing.Color]::FromArgb(255, 9, 12, 18))
  $g.FillRectangle($bg, 0, 0, $S, $S)
  # Rejilla 2x2 de cristal: la de arriba a la izquierda en ámbar, como una sesión que te espera.
  $m = $S * 0.2; $gap = $S * 0.07; $t = ($S - 2 * $m - $gap) / 2; $r = $t * 0.26
  $glass = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(38, 255, 255, 255))
  $edge = New-Object Drawing.Pen ([Drawing.Color]::FromArgb(70, 255, 255, 255)), ([math]::Max(1, $S / 120))
  $amber = New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(255, 245, 181, 68))
  for ($i = 0; $i -lt 4; $i++) {
    $x = $m + ($i % 2) * ($t + $gap); $y = $m + [math]::Floor($i / 2) * ($t + $gap)
    $p = RoundRect $x $y $t $t $r
    if ($i -eq 0) { $g.FillPath($amber, $p) } else { $g.FillPath($glass, $p); $g.DrawPath($edge, $p) }
  }
  $bmp.Save("$PSScriptRoot\public\icons\app-$S.png", [Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
