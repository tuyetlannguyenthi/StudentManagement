param(
    [int] $Port = 5201,
    [string] $ProjectPath = ".\DBConnect"
)

Write-Host "Looking for process using port $Port ..."
$netstat = netstat -ano | Select-String ":$Port\s"
if (-not $netstat) {
    Write-Host "No process found listening on port $Port."
} else {
    $lines = $netstat -split "`n"
    foreach ($line in $lines) {
        $parts = ($line -split '\s+') -ne ''
        # last column is PID
        $pid = $parts[-1]
        if ($pid -and ($pid -as [int]) -gt 0) {
            try {
                Write-Host "Killing PID $pid ..."
                Stop-Process -Id $pid -Force -ErrorAction Stop
                Write-Host "PID $pid stopped."
            } catch {
                Write-Warning "Failed to stop PID $pid: $_"
            }
        }
    }
}

# Optional: run the app on port 5201 (use dotnet run)
Write-Host "Starting backend on http://127.0.0.1:$Port ..."
Start-Process -FilePath "dotnet" -ArgumentList "run --project", $ProjectPath, "--urls", "http://127.0.0.1:$Port" -NoNewWindow
Write-Host "Started. Check output for the listening URL."