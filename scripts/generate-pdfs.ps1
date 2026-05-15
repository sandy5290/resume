$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$downloadDir = Join-Path $root "downloads"
$profileDir = Join-Path $root ".browser-profile"

New-Item -ItemType Directory -Force $downloadDir | Out-Null
New-Item -ItemType Directory -Force $profileDir | Out-Null

$browserCandidates = @(
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
)

$browser = $browserCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $browser) {
  throw "No Chrome or Edge executable found. Install Chrome/Edge or export PDFs from the browser print dialog."
}

$formats = @("ats", "modern", "executive", "technical")
$roles = @("default", "data-scientist", "genai-engineer", "data-science-manager")
$privateDataPath = Join-Path $root "resume-private-data.local.js"
$contacts = if (Test-Path $privateDataPath) { @("public", "private") } else { @("public") }

function Get-PdfFileName($format, $role, $contact) {
  $rolePart = if ($role -ne "default") { "-$role" } else { "" }
  $contactPart = if ($contact -eq "private") { "-private" } else { "" }
  return "sandeep-patil-resume-$format$rolePart$contactPart.pdf"
}

foreach ($format in $formats) {
  foreach ($role in $roles) {
    foreach ($contact in $contacts) {
      $previewFile = if ($contact -eq "private") { "private-preview.html" } else { "preview.html" }
      $htmlPath = Join-Path $root "formats\$previewFile"
      $pdfPath = Join-Path $downloadDir (Get-PdfFileName $format $role $contact)
      $baseUrl = (New-Object System.Uri($htmlPath)).AbsoluteUri
      $query = "?format=$format&contact=$contact"
      if ($role -ne "default") {
        $query = "$query&role=$role"
      }
      $url = "$baseUrl$query"

      & $browser `
        --headless=new `
        --disable-gpu `
        --no-first-run `
        --no-default-browser-check `
        --user-data-dir="$profileDir" `
        --print-to-pdf="$pdfPath" `
        --print-to-pdf-no-header `
        $url | Out-Null

      if (-not (Test-Path $pdfPath)) {
        throw "Failed to generate $pdfPath"
      }

      Write-Host "Generated $pdfPath"
    }
  }
}
