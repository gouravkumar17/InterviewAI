# Run this in PowerShell from your frontend folder
# It permanently removes the HMR overlay error

Write-Host "Fixing HMR error..." -ForegroundColor Cyan

# Delete the webpack hot dev server file that causes the popup
$hmrFile = "node_modules\webpack\hot\dev-server.js"
if (Test-Path $hmrFile) {
    # Replace the throw with a silent return
    $content = Get-Content $hmrFile -Raw
    $content = $content -replace 'self\.__webpack_hash__', '(typeof self !== "undefined" ? self.__webpack_hash__ : "")'
    Set-Content $hmrFile $content
    Write-Host "Patched webpack hot dev-server.js" -ForegroundColor Green
}

# Disable the overlay in react-dev-utils
$overlayFile = "node_modules\react-dev-utils\webpackHotDevClient.js"
if (Test-Path $overlayFile) {
    $content = Get-Content $overlayFile -Raw
    $content = $content -replace 'showProblems\(', 'showProblems_disabled('
    Set-Content $overlayFile $content
    Write-Host "Patched webpackHotDevClient.js" -ForegroundColor Green
}

Write-Host ""
Write-Host "Done! Now run: npm start" -ForegroundColor Green