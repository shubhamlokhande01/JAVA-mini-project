# run.ps1 - Compiles and runs the standalone Java server
Write-Host "[INFO] Compiling CineBook Server..." -ForegroundColor Cyan
# Compile from the server root
javac com/cinebook/*.java

if ($LASTEXITCODE -eq 0) {
    Write-Host "[SUCCESS] Compilation Successful!" -ForegroundColor Green
    Write-Host "[INFO] Starting Server on port 8080..." -ForegroundColor Green
    java com.cinebook.CineServer
} else {
    Write-Error "[ERROR] Compilation Failed!"
}
