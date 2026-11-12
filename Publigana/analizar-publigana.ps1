$ErrorActionPreference = "Stop"

# Resuelve siempre el repositorio desde el script, no desde el directorio actual.
$projectPath = $PSScriptRoot
$hostUrl = "http://localhost:9000"
$projectKey = "PubliGana"
$projectName = "PubliGana"
$tokenPointer = [IntPtr]::Zero
$secureToken = $null

Write-Host "`n===================================="
Write-Host "       ANALISIS LOCAL DE PUBLIGANA"
Write-Host "===================================="

try {
    foreach ($module in @("publigana-next", "publigana-mobile", "publigana-database")) {
        if (-not (Test-Path (Join-Path $projectPath $module) -PathType Container)) {
            throw "No se encuentra el modulo requerido: $module"
        }
    }

    $propertiesFile = Join-Path $projectPath "sonar-project.properties"
    if (-not (Test-Path $propertiesFile -PathType Leaf)) {
        throw "No se encuentra sonar-project.properties en la raiz del repositorio."
    }

    Write-Host "`n[1/4] Comprobando SonarQube local ($hostUrl)..."
    $status = Invoke-RestMethod -Uri "$hostUrl/api/system/status" -TimeoutSec 10
    if ($status.status -ne "UP") {
        throw "SonarQube local no esta operativo. Estado: $($status.status)"
    }
    Write-Host "SonarQube local esta operativo (UP)."

    Write-Host "`n[2/4] Comprobando @sonar/scan..."
    # npm instala varios shims en Windows; el .cmd evita el bloqueo de
    # sonar-scanner-npm.ps1 cuando la politica local restringe scripts.
    $scanner = Get-Command "sonar-scanner-npm.cmd" -ErrorAction SilentlyContinue
    if (-not $scanner) {
        throw "No se encuentra sonar-scanner-npm.cmd. Instala @sonar/scan 5.1.0 o compatible."
    }

    $versionOutput = & $scanner.Source "--version" 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "No se pudo consultar la version de sonar-scanner-npm."
    }
    $scannerVersion = ($versionOutput | Select-Object -First 1).ToString().Trim()
    if ($scannerVersion -notmatch '^5\.\d+\.\d+') {
        throw "Se requiere @sonar/scan version 5.x; se detecto: $scannerVersion"
    }
    Write-Host "@sonar/scan version $scannerVersion detectada."

    Write-Host "`n[3/4] Autenticacion local"
    $secureToken = Read-Host "Introduce el token de SonarQube local" -AsSecureString
    if ($null -eq $secureToken -or $secureToken.Length -eq 0) {
        throw "El token no puede estar vacio."
    }

    $tokenPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
    $tokenValue = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($tokenPointer)
    if ([string]::IsNullOrWhiteSpace($tokenValue) -or $tokenValue -match '\s') {
        throw "El token esta vacio o contiene espacios/saltos de linea."
    }

    Write-Host "`n[4/4] Analizando $projectName en $hostUrl..."
    $env:SONAR_TOKEN = $tokenValue

    Push-Location $projectPath
    try {
        # @sonar/scan v5 admite -D/--define; el token solo se entrega por entorno.
        & $scanner.Source `
            "-Dsonar.host.url=$hostUrl" `
            "-Dsonar.projectKey=$projectKey" `
            "-Dsonar.projectName=$projectName"

        $analysisExitCode = $LASTEXITCODE
        if ($analysisExitCode -ne 0) {
            throw "El analisis fallo con codigo $analysisExitCode. Revisa los mensajes anteriores y el log del servidor local."
        }
    }
    finally {
        Pop-Location
    }

    Write-Host "`nAnalisis finalizado correctamente. Codigo: 0"
}
catch {
    Write-Host "`nERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
finally {
    Remove-Item Env:\SONAR_TOKEN -ErrorAction SilentlyContinue
    $tokenValue = $null

    if ($tokenPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($tokenPointer)
    }

    $secureToken = $null
}
