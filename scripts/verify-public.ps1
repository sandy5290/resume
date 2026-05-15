$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$tracked = git ls-files
$errors = New-Object System.Collections.Generic.List[string]

function Add-Error($message) {
  $errors.Add($message) | Out-Null
}

$forbiddenTracked = @(
  "resume-private-data.local.js",
  "index-private.html",
  "formats/private-preview.html"
)

foreach ($path in $forbiddenTracked) {
  if ($tracked -contains $path) {
    Add-Error "Private/local-only file is tracked: $path"
  }
}

$trackedPrivateDownloads = $tracked | Where-Object { $_ -match "downloads/.+-(private|public)\.pdf$" }
foreach ($path in $trackedPrivateDownloads) {
  Add-Error "Ignored/private/legacy PDF is tracked: $path"
}

$formats = @("ats", "modern", "executive", "technical")
$roles = @("default", "data-scientist", "genai-engineer", "data-science-manager")
$expectedDownloads = New-Object System.Collections.Generic.HashSet[string]

foreach ($format in $formats) {
  foreach ($role in $roles) {
    $rolePart = if ($role -ne "default") { "-$role" } else { "" }
    $expectedDownloads.Add("downloads/sandeep-patil-resume-$format$rolePart.pdf") | Out-Null
  }
}

foreach ($path in $expectedDownloads) {
  if (-not (Test-Path $path)) {
    Add-Error "Expected public PDF is missing: $path"
  }
  if ($tracked -notcontains $path) {
    Add-Error "Expected public PDF is not tracked: $path"
  }
}

$trackedDownloads = $tracked | Where-Object { $_ -like "downloads/*.pdf" }
foreach ($path in $trackedDownloads) {
  if (-not $expectedDownloads.Contains($path)) {
    Add-Error "Unexpected public PDF is tracked: $path"
  }
}

$privateDataPath = Join-Path $root "resume-private-data.local.js"
if (Test-Path $privateDataPath) {
  $privateText = Get-Content $privateDataPath -Raw
  $tokens = New-Object System.Collections.Generic.HashSet[string]
  $exactPrivateValues = New-Object System.Collections.Generic.HashSet[string]

  [regex]::Matches($privateText, '"([^"]+)"') | ForEach-Object {
    if ($_.Groups[1].Value.Length -ge 5) {
      $exactPrivateValues.Add($_.Groups[1].Value) | Out-Null
    }
  }

  [regex]::Matches($privateText, "\d{5,}") | ForEach-Object {
    $tokens.Add($_.Value) | Out-Null
  }

  foreach ($path in $tracked) {
    if (-not (Test-Path $path)) {
      continue
    }

    if ($path -like "*.pdf") {
      foreach ($value in $exactPrivateValues) {
        if (Select-String -Path $path -Pattern ([regex]::Escape($value)) -Quiet -ErrorAction SilentlyContinue) {
          Add-Error "Exact private value appears in tracked PDF: $path"
        }
      }
    } else {
      foreach ($token in $tokens) {
        if (Select-String -Path $path -Pattern ([regex]::Escape($token)) -Quiet -ErrorAction SilentlyContinue) {
          Add-Error "Private token appears in tracked file: $path"
        }
      }
    }
  }
}

if ($errors.Count -gt 0) {
  $errors | ForEach-Object { Write-Error $_ }
  exit 1
}

Write-Host "Public verification passed."
