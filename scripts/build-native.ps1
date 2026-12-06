$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'native\WinIslandBridge.cs'
$outDir = Join-Path $root 'native\bin'
$exe = Join-Path $outDir 'WinIslandBridge.exe'

New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
    throw "csc.exe not found at $csc"
}

$winRuntime = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\System.Runtime.WindowsRuntime.dll'
$sysRuntime = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\System.Runtime.dll'
$sysRuntimeInteropWinRt = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\System.Runtime.InteropServices.WindowsRuntime.dll'
$winForms = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\System.Windows.Forms.dll'
$sysDrawing = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\System.Drawing.dll'
$uiaClient = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\WPF\UIAutomationClient.dll'
$uiaTypes = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\WPF\UIAutomationTypes.dll'
$winMedia = 'C:\Windows\System32\WinMetadata\Windows.Media.winmd'
$winFoundation = 'C:\Windows\System32\WinMetadata\Windows.Foundation.winmd'
$winStorage = 'C:\Windows\System32\WinMetadata\Windows.Storage.winmd'

& $csc `
    /nologo `
    /target:exe `
    /platform:x64 `
    /optimize+ `
    "/out:$exe" `
    "/reference:$winRuntime" `
    "/reference:$sysRuntime" `
    "/reference:$sysRuntimeInteropWinRt" `
    "/reference:System.Web.Extensions.dll" `
    "/reference:$winForms" `
    "/reference:$sysDrawing" `
    "/reference:$uiaClient" `
    "/reference:$uiaTypes" `
    "/reference:$winMedia" `
    "/reference:$winFoundation" `
    "/reference:$winStorage" `
    "$src"

if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host "Built $exe"
