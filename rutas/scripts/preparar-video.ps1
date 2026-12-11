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

# Escritorio: 1280x720 a 30 fps, para portátiles y pantallas medianas.
# H.264 (compatible con todo) y VP9 (más liviano; lo usan Chrome, Edge, Firefox y Safari reciente).
ffmpeg -y -i $Escritorio -vf "scale=1280:720:flags=lanczos" -c:v libx264 -profile:v high -preset slow -crf 24 `
  -maxrate 2000k -bufsize 4000k -pix_fmt yuv420p -g 60 -an -movflags +faststart "$Salida\fondo-rutas-720.mp4"
ffmpeg -y -i $Escritorio -vf "scale=1280:720:flags=lanczos" -c:v libvpx-vp9 -crf 33 -b:v 1500k -maxrate 1800k `
  -row-mt 1 -deadline good -cpu-used 3 -g 120 -pix_fmt yuv420p -an "$Salida\fondo-rutas-720.webm"

# Escritorio HD: 1920x1080 a 30 fps, solo para pantallas grandes (más de ~1500 px reales de ancho).
# Tope de ~2,8 Mbps para quedar bajo el límite de 100 MB por archivo de GitHub con el video de 4 min.
ffmpeg -y -i $Escritorio -vf "scale=1920:1080:flags=lanczos" -c:v libx264 -profile:v high -preset slow -crf 22 `
  -maxrate 2800k -bufsize 5600k -pix_fmt yuv420p -g 60 -an -movflags +faststart "$Salida\fondo-rutas-1080.mp4"
ffmpeg -y -i $Escritorio -vf "scale=1920:1080:flags=lanczos" -c:v libvpx-vp9 -crf 31 -b:v 2200k -maxrate 2600k `
  -row-mt 1 -deadline good -cpu-used 3 -g 120 -pix_fmt yuv420p -an "$Salida\fondo-rutas-1080.webm"

# Móvil: vertical 720x1280 (pantallas de celular con densidad 2x o 3x), ~1,6 Mbps.
if ($Movil -ne "") { $vfMovil = "scale=720:1280:flags=lanczos,fps=30"; $origen = $Movil }
else { $vfMovil = "crop=ih*9/16:ih,scale=720:1280:flags=lanczos,fps=30"; $origen = $Escritorio }
ffmpeg -y -i $origen -vf $vfMovil -c:v libx264 -profile:v high -preset slow -crf 24 -maxrate 1700k -bufsize 3400k `
  -pix_fmt yuv420p -g 60 -an -movflags +faststart "$Salida\fondo-rutas-movil.mp4"

# Pósteres = primer fotograma (es lo que se ve mientras llega el video, y lo único si hay movimiento reducido).
ffmpeg -y -i $Escritorio -frames:v 1 -vf "scale=1280:720" -c:v libwebp -quality 78 "$Salida\fondo-rutas-poster.webp"
ffmpeg -y -i $origen -frames:v 1 -vf ($vfMovil -replace ',fps=30', '') -c:v libwebp -quality 78 "$Salida\fondo-rutas-poster-movil.webp"

Get-ChildItem $Salida | Select-Object Name, @{ n = "MB"; e = { [math]::Round($_.Length / 1MB, 1) } }
