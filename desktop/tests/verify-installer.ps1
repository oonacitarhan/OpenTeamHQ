# Checks the actual Windows release without running the installer, modifying
# Windows application registration, or using a person's OpenTeamHQ profile.
[CmdletBinding()]
param([string]$SevenZip, [string]$ReleaseDirectory)
$ErrorActionPreference = 'Stop'
$desktop = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$version = (Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $desktop 'package.json') | ConvertFrom-Json).version
if (-not $ReleaseDirectory) { $ReleaseDirectory = Join-Path $desktop 'node_modules\.cache\desktop-release' }
$release = (Resolve-Path -LiteralPath $ReleaseDirectory).Path
if (-not $SevenZip) {
    $cache = Join-Path $env:LOCALAPPDATA 'electron-builder\Cache'
    $found = Get-ChildItem -LiteralPath $cache -Directory -Filter '7zip*' |
        ForEach-Object { Get-ChildItem -LiteralPath $_.FullName -Recurse -File -Filter '7za.exe' } |
        Where-Object { $_.FullName -like '*win-x64*' } | Select-Object -First 1
    $SevenZip = $found.FullName
}
if (-not $SevenZip -or -not (Test-Path -LiteralPath $SevenZip -PathType Leaf)) { throw 'Provide a 7-Zip executable using -SevenZip.' }
$setup = Join-Path $release "OpenTeamHQ-Setup-$version-x64.exe"
$payload = Join-Path $release "OpenTeamHQ-Payload-$version-x64.exe"
$zip = Join-Path $release "OpenTeamHQ-$version-win-x64.zip"
$assembly = [Reflection.Assembly]::LoadFile($setup)
if ($assembly.GetName().Version.ToString(3) -ne $version) { throw 'Installer version mismatch.' }
function Get-ResourceDigest([string]$Id) {
    $stream = $assembly.GetManifestResourceStream($Id)
    if (-not $stream) { throw "Missing installer resource $Id" }
    try { return (Get-FileHash -Algorithm SHA256 -InputStream $stream).Hash }
    finally { $stream.Dispose() }
}
$checks = @{
    'Application.exe' = $payload
    'Setup.xaml' = Join-Path $desktop 'installer\Setup.xaml'
    'Logo.png' = Join-Path $desktop 'build\ui\icon.png'
    'Privacy.en' = Join-Path $desktop '..\PRIVACY.md'
    'Privacy.tr' = Join-Path $desktop '..\PRIVACY.tr.md'
    'Terms.en' = Join-Path $desktop '..\USER_AGREEMENT.md'
    'Terms.tr' = Join-Path $desktop '..\USER_AGREEMENT.tr.md'
    'Words.json' = Join-Path $desktop 'build\setup\words.json'
    'Directory.json' = Join-Path $desktop 'build\setup\directory.json'
    'MIT' = Join-Path $desktop '..\LICENSE'
}
foreach ($id in $checks.Keys) {
    if ((Get-ResourceDigest $id) -ne (Get-FileHash -Algorithm SHA256 -LiteralPath $checks[$id]).Hash) {
        throw "Installer resource mismatch for $id"
    }
}
if ($assembly.GetType('Release').GetField('Sha256').GetRawConstantValue() -ne (Get-ResourceDigest 'Application.exe')) {
    throw 'The installer checksum does not match the embedded payload.'
}
Write-Output 'PASS production wizard version, local notices, translations, directory and embedded installer digest'

$expected = Join-Path $release 'win-unpacked'
$files = @(Get-ChildItem -LiteralPath $expected -File -Recurse)
if ($files.Count -lt 20 -or -not (Test-Path -LiteralPath (Join-Path $expected 'resources\app.asar'))) { throw 'Missing desktop distribution.' }
$base = [IO.Path]::GetFullPath((Join-Path $desktop '.cache\tests'))
$tmp = Join-Path $base ('verify-' + [Guid]::NewGuid().ToString('N'))
[void][IO.Directory]::CreateDirectory($tmp)
try {
    foreach ($source in @($payload, $zip)) {
        $folder = Join-Path $tmp ([IO.Path]::GetExtension($source).TrimStart('.'))
        $details = & $SevenZip x $source "-o$folder" -y
        # The NSIS wrapper can leave a trailing data warning when auto-opening
        # its embedded 7z. A warning cannot bypass any file comparison below.
        if ($LASTEXITCODE -gt 1 -or ($LASTEXITCODE -eq 1 -and $source -eq $zip)) { throw "Cannot extract $source" }
        foreach ($file in $files) {
            $part = $file.FullName.Substring($expected.Length + 1)
            $target = Join-Path $folder $part
            if ((Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash) {
                throw "Byte mismatch in $part"
            }
        }
        $actual = @(Get-ChildItem -LiteralPath $folder -File -Recurse)
        if ($actual.Count -ne $files.Count) { throw "Unexpected file count in $source" }
        Write-Output ('PASS all ' + $actual.Count + ' application files match ' + [IO.Path]::GetFileName($source))
    }
} finally {
    $target = (Resolve-Path -LiteralPath $tmp).Path
    if ([IO.Path]::GetDirectoryName($target) -eq $base -and [IO.Path]::GetFileName($target) -match '^verify-[a-f0-9]{32}$') {
        Remove-Item -LiteralPath $target -Recurse -Force
    }
}
