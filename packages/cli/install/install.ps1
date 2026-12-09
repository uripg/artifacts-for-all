# Installs the pokki CLI on Windows:  irm https://pokki.me/install.ps1 | iex
# Env: POKKI_VERSION (default: latest), POKKI_INSTALL_DIR (default: %LOCALAPPDATA%\pokki\bin),
#      POKKI_INSTALL_URL (default: https://pokki.me), POKKI_SKIP_VERIFY=1 (skip the checksum check),
#      POKKI_SKIP_SKILL=1 (do not install the agent skill).
& {
  $ErrorActionPreference = 'Stop'
  # The progress bar makes Invoke-WebRequest many times slower on Windows PowerShell 5.
  $ProgressPreference = 'SilentlyContinue'
  if (-not [Environment]::Is64BitOperatingSystem) { throw 'pokki install: pokki needs 64-bit Windows.' }
  $base = if ($env:POKKI_INSTALL_URL) { $env:POKKI_INSTALL_URL.TrimEnd('/') } else { 'https://pokki.me' }
  $dir = if ($env:POKKI_INSTALL_DIR) { $env:POKKI_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA 'pokki\bin' }
  $version = if ($env:POKKI_VERSION) { $env:POKKI_VERSION } else { [string](Invoke-RestMethod "$base/cli/latest") }
  $version = $version.Trim().TrimStart('v')
  $name = 'pokki-windows-x64.exe'

  $tmp = Join-Path ([IO.Path]::GetTempPath()) "pokki-$([Guid]::NewGuid())"
  New-Item -ItemType Directory -Force $tmp | Out-Null
  try {
    $exe = Join-Path $tmp $name
    Invoke-WebRequest "$base/cli/v/$version/$name" -OutFile $exe -UseBasicParsing
    if ($env:POKKI_SKIP_VERIFY -eq '1') {
      Write-Warning 'POKKI_SKIP_VERIFY=1, not verifying the download'
    } else {
      $sums = Join-Path $tmp 'SHA256SUMS'
      Invoke-WebRequest "$base/cli/v/$version/SHA256SUMS" -OutFile $sums -UseBasicParsing
      $expected = ''
      foreach ($line in Get-Content $sums) {
        $parts = $line.Trim() -split '\s+'
        if ($parts.Count -ge 2 -and ($parts[1] -eq $name -or $parts[1] -eq "*$name")) { $expected = $parts[0].ToLower(); break }
      }
      $actual = (Get-FileHash $exe -Algorithm SHA256).Hash.ToLower()
      if (-not $expected -or $expected -ne $actual) { throw "pokki install: checksum mismatch for ${name}, refusing to install" }
    }
    New-Item -ItemType Directory -Force $dir | Out-Null
    Move-Item -Force $exe (Join-Path $dir 'pokki.exe')
  } finally {
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
  }
  Write-Host "Installed pokki $version to $(Join-Path $dir 'pokki.exe')"

  $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
  if (($userPath -split ';') -notcontains $dir) {
    [Environment]::SetEnvironmentVariable('Path', ((@($userPath, $dir) | Where-Object { $_ }) -join ';'), 'User')
    $env:Path = "$env:Path;$dir"
    Write-Host "Added $dir to your user PATH; new terminals will find pokki."
  }
  # The agent skill, through skills.sh; without Node the command says how to set it up, and the install still succeeds.
  if ($env:POKKI_SKIP_SKILL -ne '1') {
    Write-Host ''
    Write-Host 'Installing the Pokki skill for your coding agents (npx skills add)...'
    try { $null | & (Join-Path $dir 'pokki.exe') skill } catch { Write-Warning $_ }
  }
  Write-Host ''
  Write-Host 'Next, make a page (no account needed): pokki create doc --title "Hello"'
  Write-Host 'To keep your pages, sign in: pokki login'
}
