param([string]$OutputFile)
$ErrorActionPreference = 'Stop'
$writer = [Resources.ResourceWriter]::new($OutputFile)
try {
  foreach ($weight in @('regular','semibold')) {
    $file = Join-Path $PSScriptRoot "fonts\$weight.ttf"
    $writer.AddResource("fonts/$weight.ttf", [IO.File]::OpenRead($file), $true)
  }
} finally { $writer.Dispose() }
