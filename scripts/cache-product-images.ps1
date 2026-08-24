$ErrorActionPreference = 'Stop'

$projectRoot = (Get-Location).Path
$productsPath = Join-Path $projectRoot 'lib\data\products.ts'
$imageDirectory = Join-Path $projectRoot 'public\images\products'
$manifestPath = Join-Path $imageDirectory 'manifest.json'
$source = [System.IO.File]::ReadAllText($productsPath)
$urls = [regex]::Matches($source, 'https://cdn\.shopify\.com/[^"''\s]+') |
  ForEach-Object Value |
  Select-Object -Unique

if ($urls.Count -ne 130) {
  throw "Expected 130 Shopify product images, found $($urls.Count)."
}

[System.IO.Directory]::CreateDirectory($imageDirectory) | Out-Null
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$manifest = [ordered]@{}
$completed = 0

foreach ($url in $urls) {
  $sha256 = [System.Security.Cryptography.SHA256]::Create()
  try {
    $hashBytes = $sha256.ComputeHash($utf8NoBom.GetBytes($url))
  } finally {
    $sha256.Dispose()
  }
  $hash = ([System.BitConverter]::ToString($hashBytes) -replace '-', '').ToLowerInvariant().Substring(0, 20)
  $extension = [System.IO.Path]::GetExtension(([uri]$url).AbsolutePath).ToLowerInvariant()
  if ($extension -notin @('.avif', '.gif', '.jpg', '.jpeg', '.png', '.webp')) { $extension = '.jpg' }
  $filename = "$hash$extension"
  $destination = Join-Path $imageDirectory $filename

  if (-not (Test-Path $destination) -or (Get-Item $destination).Length -eq 0) {
    $downloaded = $false
    for ($attempt = 1; $attempt -le 4 -and -not $downloaded; $attempt++) {
      try {
        Invoke-WebRequest -Uri $url -OutFile $destination -UseBasicParsing -TimeoutSec 60
        if ((Get-Item $destination).Length -gt 0) { $downloaded = $true }
      } catch {
        Remove-Item -LiteralPath $destination -Force -ErrorAction SilentlyContinue
        if ($attempt -eq 4) { throw "Unable to cache $url after $attempt attempts: $($_.Exception.Message)" }
        Start-Sleep -Seconds ($attempt * 2)
      }
    }
  }

  $manifest[$url] = "/images/products/$filename"
  $completed++
  Write-Output "[$completed/$($urls.Count)] $filename"
}

$updatedSource = $source
foreach ($url in $urls) {
  $updatedSource = $updatedSource.Replace($url, $manifest[$url])
}

if ($updatedSource -eq $source) { throw 'No Shopify image URLs were replaced in products.ts.' }

[System.IO.File]::WriteAllText($manifestPath, ($manifest | ConvertTo-Json -Depth 2), $utf8NoBom)
[System.IO.File]::WriteAllText($productsPath, $updatedSource, $utf8NoBom)
Write-Output "Cached $($urls.Count) verified Shopify images in public/images/products."
