# Prepara el video de fondo de «Sigue las huellas» a partir del video de dron de 4 min.
# Requiere ffmpeg en el PATH.  Uso (PowerShell, desde la carpeta rutas/):
#   .\scripts\preparar-video.ps1 -Escritorio "C:\Users\lopez\Desktop\recursos_sotaquira\salida_video_dron\<video web 1080p>.mp4" `
#                                -Movil      "C:\Users\lopez\Desktop\recursos_sotaquira\salida_video_dron\<video movil 720x1280>.mp4"
# Si no se pasa -Movil, la versión vertical se recorta del centro del video de escritorio.
param(
  [Parameter(Mandatory = $true)][string]$Escritorio,
  [string]$Movil = "",
  [string]$Salida = ""
)
$ErrorActionPreference = "Stop"
# En Windows PowerShell 5.1, $PSScriptRoot llega vacío en los valores por defecto de param(): se resuelve aquí.
if ($Salida -eq "") { $Salida = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "..\public\video" }
New-Item -ItemType Directory -Force -Path $Salida | Out-Null

# Escritorio: 1280x720 a 24 fps. Detrás del velo oscuro no se nota la diferencia con 1080p y pesa ~4 veces menos.
# H.264 (compatible con todo) y VP9 (más liviano; lo usan Chrome, Edge, Firefox y Safari reciente).
ffmpeg -y -i $Escritorio -vf "scale=1280:720:flags=lanczos,fps=24" -c:v libx264 -profile:v high -preset slow -crf 28 `
  -maxrate 1600k -bufsize 3200k -pix_fmt yuv420p -g 48 -an -movflags +faststart "$Salida\fondo-rutas-720.mp4"
ffmpeg -y -i $Escritorio -vf "scale=1280:720:flags=lanczos,fps=24" -c:v libvpx-vp9 -crf 40 -b:v 1100k -maxrate 1400k `
  -row-mt 1 -deadline good -cpu-used 2 -g 96 -pix_fmt yuv420p -an "$Salida\fondo-rutas-720.webm"

# Móvil: vertical 540x960, ~1 Mbps.
if ($Movil -ne "") { $vfMovil = "scale=540:960:flags=lanczos,fps=24"; $origen = $Movil }
else { $vfMovil = "crop=ih*9/16:ih,scale=540:960:flags=lanczos,fps=24"; $origen = $Escritorio }
ffmpeg -y -i $origen -vf $vfMovil -c:v libx264 -profile:v high -preset slow -crf 29 -maxrate 1000k -bufsize 2000k `
  -pix_fmt yuv420p -g 48 -an -movflags +faststart "$Salida\fondo-rutas-movil.mp4"

# Pósteres = primer fotograma (es lo que se ve mientras llega el video, y lo único si hay movimiento reducido).
ffmpeg -y -i $Escritorio -frames:v 1 -vf "scale=1280:720" -c:v libwebp -quality 55 "$Salida\fondo-rutas-poster.webp"
ffmpeg -y -i $origen -frames:v 1 -vf ($vfMovil -replace ',fps=24', '') -c:v libwebp -quality 55 "$Salida\fondo-rutas-poster-movil.webp"

Get-ChildItem $Salida | Select-Object Name, @{ n = "MB"; e = { [math]::Round($_.Length / 1MB, 1) } }
