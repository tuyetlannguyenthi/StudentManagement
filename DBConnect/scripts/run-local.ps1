param(
    [string] $SourceFrontend = ".\cozastore-master",
    [string] $RepoFolder = ".",
    [string] $WwwrootSub = "cozastore-master"
)

# 1) Start LocalDB
Write-Host "Starting LocalDB (MSSQLLocalDB)..."
try {
    sqllocaldb start MSSQLLocalDB | Out-Null
    Write-Host "LocalDB started."
} catch {
    Write-Warning "Could not start LocalDB. Ensure SQL LocalDB is installed."
}

# 2) Deploy frontend into wwwroot (uses deploy-frontend.ps1 if present)
$deployScript = Join-Path $PSScriptRoot "deploy-frontend.ps1"
if (Test-Path $deployScript) {
    Write-Host "Deploying frontend using deploy-frontend.ps1..."
    & $deployScript -SourceFolder $SourceFrontend -WwwrootFolder ".\wwwroot" -WebSubFolder $WwwrootSub
} else {
    Write-Warning "deploy-frontend.ps1 not found. Copy $SourceFrontend to .\wwwroot\$WwwrootSub manually."
}

# 3) Ensure dotnet-ef available
if (-not (Get-Command dotnet-ef -ErrorAction SilentlyContinue)) {
    Write-Host "Installing dotnet-ef tool (if not installed)..."
    dotnet tool install --global dotnet-ef
    $env:PATH += ";" + "$env:USERPROFILE\.dotnet\tools"
}

# 4) Run EF migrations / update database
Write-Host "Applying EF migrations..."
try {
    dotnet ef database update --project .\DBConnect --startup-project .\DBConnect
    Write-Host "Database updated."
} catch {
    Write-Warning "dotnet ef failed. Ensure project builds and connection string in appsettings.json is correct."
}

# 5) Start backend (runs in new window)
Write-Host "Starting backend: dotnet run --project .\DBConnect"
Start-Process -FilePath "dotnet" -ArgumentList "run --project .\DBConnect" -NoNewWindow

Write-Host ""
Write-Host "Waiting a few seconds for the app to start..."
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "Open Swagger to inspect endpoints (replace port if different):"
Write-Host "  https://localhost:7232/swagger/index.html  (or check console output of 'dotnet run' for exact URL)"
Write-Host ""
Write-Host "Open product detail (example):"
Write-Host "  https://localhost:7232/$WwwrootSub/product-detail.html?id=1"
Write-Host ""
Write-Host "If no product exists, use Swagger or curl to POST /api/product and POST /api/productimage, or run a seed script."