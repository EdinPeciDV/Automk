# Encode AUTO MK hero video clips for the web.
# Needs ffmpeg + ffprobe on PATH:  winget install Gyan.FFmpeg   (then open a new terminal)
#
# Usage (from the repo root, PowerShell):
#   .\tools\encode-hero.ps1 -Variant desktop -Clips .\raw\d1.mp4,.\raw\d2.mp4
#   .\tools\encode-hero.ps1 -Variant mobile  -Clips .\raw\m1.mp4,.\raw\m2.mp4
#
# Output: web/public/videos/urus-hero-<variant>.webm/.mp4 and web/public/images/urus-hero-<variant>.webp
param(
  [ValidateSet('desktop', 'mobile')][string]$Variant = 'desktop',
  [Parameter(Mandatory = $true)][string[]]$Clips,
  [string]$PublicDir = 'web/public',
  [double]$Fade = 0.4
)
$ErrorActionPreference = 'Stop'
$inv = [Globalization.CultureInfo]::InvariantCulture   # decimals with a dot, whatever the Windows locale

if ($Variant -eq 'desktop') { $w = 1920; $h = 1080; $crfMp4 = 26; $crfWebm = 34; $maxMB = 4.0 }
else                        { $w = 1080; $h = 1920; $crfMp4 = 28; $crfWebm = 36; $maxMB = 2.5 }

$videos = Join-Path $PublicDir 'videos'; $images = Join-Path $PublicDir 'images'
New-Item -ItemType Directory -Force $videos, $images | Out-Null
$tmp = Join-Path $env:TEMP 'automk-hero'; New-Item -ItemType Directory -Force $tmp | Out-Null

# a) join the clips (re-encoded at high quality, so clips with different settings still join) + b) drop audio
$list = Join-Path $tmp 'concat.txt'
$Clips | ForEach-Object { "file '" + ((Resolve-Path $_).Path -replace '\\', '/') + "'" } | Set-Content -Encoding ascii $list
$joined = Join-Path $tmp "joined-$Variant.mp4"
ffmpeg -hide_banner -y -f concat -safe 0 -i $list -an -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p $joined
if ($LASTEXITCODE -ne 0) { throw 'ffmpeg concat failed' }

# e) fade in from black and out to black, so the loop is smooth
$dur = [double]::Parse((ffprobe -v error -show_entries format=duration -of csv=p=0 $joined).Trim(), $inv)
$outStart = ($dur - $Fade).ToString('0.000', $inv)
$fadeStr = $Fade.ToString('0.000', $inv)
# c) never upscale; fit inside WxH; even dimensions
$vf = "scale='min(iw,$w)':'min(ih,$h)':force_original_aspect_ratio=decrease:force_divisible_by=2,fade=t=in:st=0:d=$fadeStr,fade=t=out:st=${outStart}:d=$fadeStr,format=yuv420p"

function Encode($codec, [int]$crf, $out) {
  if ($codec -eq 'mp4') {
    ffmpeg -hide_banner -y -i $joined -an -vf $vf -c:v libx264 -preset slow -profile:v high -crf $crf -movflags +faststart $out
  } else {
    ffmpeg -hide_banner -y -i $joined -an -vf $vf -c:v libvpx-vp9 -crf $crf -b:v 0 -row-mt 1 -deadline good -cpu-used 2 $out
  }
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg $codec encode failed" }
}

foreach ($codec in 'mp4', 'webm') {
  $out = Join-Path $videos "urus-hero-$Variant.$codec"
  $crf = if ($codec -eq 'mp4') { $crfMp4 } else { $crfWebm }
  do {
    Encode $codec $crf $out
    $mb = (Get-Item $out).Length / 1MB
    Write-Host ("{0}: CRF {1} -> {2:N2} MB (target {3} MB)" -f $out, $crf, $mb, $maxMB)
    $crf += 2
  } while ($mb -gt $maxMB -and $crf -le 44)
}

# d) poster: a frame AFTER the fade-in (0.6s), never the black first frame
$poster = Join-Path $images "urus-hero-$Variant.webp"
ffmpeg -hide_banner -y -ss 0.6 -i (Join-Path $videos "urus-hero-$Variant.mp4") -frames:v 1 -c:v libwebp -quality 82 $poster
if ($LASTEXITCODE -ne 0) { throw 'poster export failed' }
Write-Host "Done: $Variant  ->  $videos , $poster"
