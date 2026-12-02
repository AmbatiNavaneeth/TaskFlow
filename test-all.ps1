
$ErrorActionPreference = "Continue"

$ProjectRoot = $PSScriptRoot
$FrontendPath = Join-Path $ProjectRoot "frontend"

$Results = @()

function Run-Check {
    param(
        [string]$Name,
        [string]$Command,
        [string[]]$Arguments,
        [string]$WorkingDirectory = $ProjectRoot
    )

    Write-Host "`n========================================" -ForegroundColor DarkGray
    Write-Host "TEST: $Name" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor DarkGray

    try {
        Push-Location $WorkingDirectory

        & $Command @Arguments

        if ($LASTEXITCODE -ne 0) {
            throw "Command failed with exit code $LASTEXITCODE"
        }

        $script:Results += [PSCustomObject]@{
            Test = $Name
            Status = "PASS"
        }

        Write-Host "`nPASS: $Name" -ForegroundColor Green
    }
    catch {
        $script:Results += [PSCustomObject]@{
            Test = $Name
            Status = "FAIL"
        }

        Write-Host "`nFAIL: $Name" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
    }
    finally {
        Pop-Location
    }
}

function Run-HttpCheck {
    param(
        [string]$Name,
        [string]$Url
    )

    Write-Host "`nTEST: $Name" -ForegroundColor Cyan

    try {
        $Response = Invoke-WebRequest `
            -Uri $Url `
            -UseBasicParsing `
            -TimeoutSec 10

        if ($Response.StatusCode -lt 200 -or $Response.StatusCode -ge 400) {
            throw "Unexpected HTTP status: $($Response.StatusCode)"
        }

        $script:Results += [PSCustomObject]@{
            Test = $Name
            Status = "PASS"
        }

        Write-Host "PASS: $Name ($($Response.StatusCode))" -ForegroundColor Green
    }
    catch {
        $script:Results += [PSCustomObject]@{
            Test = $Name
            Status = "FAIL"
        }

        Write-Host "FAIL: $Name" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "          TASKFLOW FULL TEST" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

# 1. Start Docker services
Run-Check "Docker services startup" "docker" @(
    "compose", "up", "-d"
)

# 2. Verify MySQL
Run-Check "MySQL database connection" "docker" @(
    "compose", "exec", "-T", "db",
    "mysqladmin", "ping", "-h", "localhost",
    "-u", "root", "-proot_taskflow_password", "--silent"
)

# 3. Django system check
Run-Check "Django system check" "docker" @(
    "compose", "exec", "-T", "backend",
    "python", "manage.py", "check", "--database", "default"
)

# 4. Check pending migrations
Run-Check "Database migrations check" "docker" @(
    "compose", "exec", "-T", "backend",
    "python", "manage.py", "migrate", "--check", "--noinput"
)

# 5. Backend automated tests
Run-Check "Backend automated tests" "docker" @(
    "compose", "exec", "-T", "backend",
    "python", "manage.py", "test"
)

# 6. Frontend lint
Run-Check "Frontend ESLint" "npm.cmd" @(
    "run", "lint"
) $FrontendPath

# 7. Frontend production build
Run-Check "Frontend production build" "npm.cmd" @(
    "run", "build"
) $FrontendPath

# 8. Backend HTTP check
Run-HttpCheck "Backend HTTP availability" "http://localhost:8000/admin/login/"

# 9. Frontend HTTP check
Run-HttpCheck "Frontend HTTP availability" "http://localhost:5173/"

# Final report
Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "           FINAL TEST REPORT" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow

$Results | Format-Table -AutoSize

$Passed = @($Results | Where-Object { $_.Status -eq "PASS" }).Count
$Failed = @($Results | Where-Object { $_.Status -eq "FAIL" }).Count
$Total = $Results.Count

Write-Host "Total: $Total | Passed: $Passed | Failed: $Failed"

if ($Failed -eq 0) {
    Write-Host "`nALL TESTS PASSED!" -ForegroundColor Green
    exit 0
}
else {
    Write-Host "`nSOME TESTS FAILED. Check the errors above." -ForegroundColor Red
    exit 1
}
