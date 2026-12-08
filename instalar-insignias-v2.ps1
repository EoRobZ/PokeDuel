$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (!(Test-Path -LiteralPath 'index.html') -or !(Test-Path -LiteralPath 'js/badges-v151.js') -or !(Test-Path -LiteralPath 'insignias-v2.csv')) { throw 'Extraia os arquivos na raiz do Pokemon Duel, junto ao index.html e a pasta js.' }
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Drawing
function Test-Png([string]$path) {
    if (!(Test-Path -LiteralPath $path -PathType Leaf)) { return $false }
    $img = $null
    try {
        $bytes = [IO.File]::ReadAllBytes($path)
        if ($bytes.Length -lt 33 -or [BitConverter]::ToString($bytes,0,8) -ne '89-50-4E-47-0D-0A-1A-0A' -or [BitConverter]::ToString($bytes,$bytes.Length-8,8) -ne '49-45-4E-44-AE-42-60-82') { return $false }
        $img = [System.Drawing.Image]::FromFile($path)
        return ($img.Width -gt 0 -and $img.Height -gt 0 -and $img.Width -le 4096 -and $img.Height -le 4096)
    } catch { return $false } finally { if ($img) { $img.Dispose() } }
}
function Save-Optimized([string]$source,[string]$dest) {
    $img = $null; $bmp = $null; $graphics = $null
    try {
        $img = [System.Drawing.Image]::FromFile($source)
        $factor = [Math]::Min(1.0,256.0/[Math]::Max($img.Width,$img.Height))
        if ($factor -eq 1.0) { $img.Dispose(); $img=$null; Copy-Item -LiteralPath $source -Destination $dest -Force; return }
        $w=[Math]::Max(1,[int][Math]::Round($img.Width*$factor)); $h=[Math]::Max(1,[int][Math]::Round($img.Height*$factor))
        $bmp=New-Object System.Drawing.Bitmap($w,$h,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $graphics=[System.Drawing.Graphics]::FromImage($bmp)
        $graphics.Clear([System.Drawing.Color]::Transparent)
        $graphics.CompositingMode=[System.Drawing.Drawing2D.CompositingMode]::SourceCopy
        $graphics.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.PixelOffsetMode=[System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $graphics.DrawImage($img,0,0,$w,$h)
        $bmp.Save($dest,[System.Drawing.Imaging.ImageFormat]::Png)
    } finally { if ($graphics) {$graphics.Dispose()}; if ($bmp) {$bmp.Dispose()}; if ($img) {$img.Dispose()} }
}
Write-Host 'POKEMON DUEL - INSTALADOR DE INSIGNIAS V2' -ForegroundColor Cyan
Write-Host 'Fonte principal: Pokepedia (arquivos PNG por regiao).'
Write-Host '1 - Kanto (8 imagens)'
Write-Host '2 - Todas as regioes e variantes (72 imagens)'
$choice = Read-Host 'Escolha 1 ou 2'
if ($choice -notin @('1','2')) { Write-Host 'Cancelado.'; exit 0 }
$items = @(Import-Csv -LiteralPath 'insignias-v2.csv' -Encoding UTF8 | Where-Object { $choice -eq '2' -or $_.region -eq 'kanto' })
$ok=0; $skip=0; $failed=@(); $details=@(); $i=0
foreach ($item in $items) {
    $i++; $dest=Join-Path $PSScriptRoot $item.path
    if ($item.path -notmatch '^images/badges/[a-z-]+/[a-z-]+\.png$') { throw 'Caminho invalido na lista.' }
    Write-Host "[$i/$($items.Count)] $($item.region) / $($item.name)" -NoNewline
    if (Test-Png $dest) { $skip++; $details+="EXISTENTE | $($item.path)"; Write-Host ' - ja existe' -ForegroundColor Green; continue }
    New-Item -ItemType Directory -Path (Split-Path -Parent $dest) -Force | Out-Null
    $temp="$dest.download"; $out="$dest.ready.png"; $done=$false; $errMsg=''
    foreach ($url in @($item.primary,$item.secondary)) {
        try {
            Invoke-WebRequest -Uri $url -UseBasicParsing -UserAgent 'PokemonDuelFanProject/2.0 (local asset installer)' -TimeoutSec 20 -OutFile $temp
            if (!(Test-Png $temp)) { throw 'Resposta nao e um PNG valido.' }
            Save-Optimized $temp $out
            if (!(Test-Png $out)) { throw 'Falha na validacao da imagem otimizada.' }
            Move-Item -LiteralPath $out -Destination $dest -Force
            $details+="OK | $($item.path) | $url | $($item.source)"; $done=$true; break
        } catch { $errMsg=$_.Exception.Message } finally { Remove-Item -LiteralPath $temp,$out -Force -ErrorAction SilentlyContinue }
    }
    if ($done) { $ok++; Write-Host ' - OK' -ForegroundColor Green } else { $failed+="$($item.path) | $($item.source) | $errMsg"; Write-Host ' - FALHOU' -ForegroundColor Yellow }
    Start-Sleep -Milliseconds 300
}
$report=@("Novos: $ok | Existentes: $skip | Falhas: $($failed.Count)",'','FALHAS:')+$failed+@('','DETALHES:')+$details
$report | Set-Content -LiteralPath 'relatorio-insignias-v2.txt' -Encoding UTF8
Write-Host "Concluido: $ok novos, $skip existentes, $($failed.Count) falhas." -ForegroundColor Cyan
Write-Host 'Veja relatorio-insignias-v2.txt. Se houver falhas, execute novamente ou envie o relatorio.'
