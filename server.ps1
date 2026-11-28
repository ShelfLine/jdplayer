param(
    [int]$Port = 8080
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$LoopbackUrl = "http://127.0.0.1:$Port/"
$LocalhostUrl = "http://localhost:$Port/"

$MimeTypes = @{
    ".html"        = "text/html; charset=utf-8"
    ".css"         = "text/css; charset=utf-8"
    ".js"          = "application/javascript; charset=utf-8"
    ".json"        = "application/json; charset=utf-8"
    ".webmanifest" = "application/manifest+json; charset=utf-8"
    ".png"         = "image/png"
    ".jpg"         = "image/jpeg"
    ".jpeg"        = "image/jpeg"
    ".svg"         = "image/svg+xml"
    ".ico"         = "image/x-icon"
    ".mp3"         = "audio/mpeg"
    ".m4a"         = "audio/mp4"
}

$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
$Listener.Start()

$LanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -ne "127.0.0.1" -and $_.PrefixOrigin -ne "WellKnown" -and $_.IPAddress -notlike "169.254.*" } |
    Select-Object -ExpandProperty IPAddress

Write-Host "JD Player Server running at:" -ForegroundColor Green
Write-Host "  $LoopbackUrl" -ForegroundColor Cyan
Write-Host "  $LocalhostUrl" -ForegroundColor Cyan
foreach ($ip in $LanIps) {
    Write-Host "  http://${ip}:$Port/  (Open on Phone / iPhone / Tablet on same Wi-Fi)" -ForegroundColor Yellow
}
Write-Host "Press Ctrl+C to stop the server." -ForegroundColor DarkGray

function Send-HttpResponse {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [int]$StatusCode,
        [string]$StatusText,
        [string]$ContentType,
        [byte[]]$Body,
        [bool]$HeadOnly = $false
    )
    $headerText = "HTTP/1.1 $StatusCode $StatusText`r`n" +
                  "Content-Type: $ContentType`r`n" +
                  "Content-Length: $($Body.Length)`r`n" +
                  "Cache-Control: no-cache`r`n" +
                  "Connection: close`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
    $Stream.Write($headerBytes, 0, $headerBytes.Length)
    if (-not $HeadOnly -and $Body.Length -gt 0) {
        $Stream.Write($Body, 0, $Body.Length)
    }
}

try {
    while ($true) {
        $client = $Listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 2500
            $client.SendTimeout = 5000
            $stream = $client.GetStream()
            $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                $client.Close()
                continue
            }

            # Drain remaining request headers before responding
            while ($true) {
                $hdr = $reader.ReadLine()
                if ($null -eq $hdr -or $hdr -eq "") { break }
            }

            $parts = $requestLine.Split(' ')
            $method = if ($parts.Length -ge 1) { $parts[0].ToUpperInvariant() } else { "GET" }
            $rawTarget = if ($parts.Length -ge 2) { $parts[1] } else { "/" }
            $pathOnly = ($rawTarget -split '\?')[0]
            $decodedPath = [System.Uri]::UnescapeDataString($pathOnly).TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($decodedPath)) {
                $decodedPath = "index.html"
            }

            $safePath = $decodedPath.Replace('/', [System.IO.Path]::DirectorySeparatorChar)
            $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $safePath))

            if (-not $fullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
                $forbidden = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden")
                Send-HttpResponse -Stream $stream -StatusCode 403 -StatusText "Forbidden" -ContentType "text/plain; charset=utf-8" -Body $forbidden
            } elseif (Test-Path $fullPath -PathType Leaf) {
                $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
                $ctype = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
                $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                Send-HttpResponse -Stream $stream -StatusCode 200 -StatusText "OK" -ContentType $ctype -Body $bytes -HeadOnly ($method -eq "HEAD")
            } else {
                $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                Send-HttpResponse -Stream $stream -StatusCode 404 -StatusText "Not Found" -ContentType "text/plain; charset=utf-8" -Body $notFound -HeadOnly ($method -eq "HEAD")
            }
        } catch {
            # Ignore aborted client sockets
        } finally {
            $client.Close()
        }
    }
} finally {
    $Listener.Stop()
}
