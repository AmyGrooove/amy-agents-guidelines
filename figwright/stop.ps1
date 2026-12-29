[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateRange(1,2147483647)][int]$TargetPid,
    [ValidateRange(1,65535)][int]$Port = 3055,
    [switch]$Stop,
    [guid]$Instance
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

function Assert-IdleLeader {
    $nodes = @(Get-CimInstance Win32_Process -Filter "Name='node.exe'")
    $node = $nodes | Where-Object ProcessId -eq $TargetPid
    if (!$node -or $process.HasExited -or $node.CommandLine -cne $command) {
        throw 'Figwright process exited or changed.'
    }
    $owner = Invoke-CimMethod -InputObject $node -MethodName GetOwnerSid
    if ($owner.ReturnValue -ne 0 -or $owner.Sid -ne [Security.Principal.WindowsIdentity]::GetCurrent().User.Value) {
        throw 'Cannot confirm current user ownership.'
    }
    foreach ($peer in $nodes) {
        if ($peer.ProcessId -ne $TargetPid -and (!$peer.CommandLine -or $peer.CommandLine -match '@figwright[\\/]mcp|figwright[\\/]context\.mjs')) {
            throw 'Another possible Figwright client exists or its command line is unavailable.'
        }
    }
    $released = Get-Content -Raw -LiteralPath "$dir\released" | ConvertFrom-Json
    if ($released.pid -ne $TargetPid -or $released.entry -cne $entry -or $released.parent -ne $node.ParentProcessId -or
        (Get-CimInstance Win32_Process -Filter "ProcessId=$($node.ParentProcessId)")) {
        throw 'Adapter still present or clean stdio release unconfirmed.'
    }
    $lock = Get-Content -Raw -LiteralPath "$env:TEMP\figwright\leader-$Port.json" | ConvertFrom-Json
    if ($lock.pid -ne $TargetPid -or $lock.port -ne $Port -or $lock.serverVersion -ne '0.8.1' -or
        [Math]::Abs($started - $lock.processStartedAt) -gt 2000) {
        throw 'Figwright leader record does not match the process and start time.'
    }
    $connections = @(Get-NetTCPConnection | Where-Object {
        $_.LocalPort -eq $Port -or $_.RemotePort -eq $Port -or $_.OwningProcess -eq $TargetPid
    })
    if ($connections.Count -ne 1 -or $connections[0].State -ne 'Listen' -or
        $connections[0].LocalAddress -ne '127.0.0.1' -or $connections[0].LocalPort -ne $Port -or
        $connections[0].OwningProcess -ne $TargetPid) {
        throw 'Port owner changed, listener missing or network activity detected.'
    }
    if ($process.HasExited -or $process.TotalProcessorTime.Ticks -ne $cpu -or
        (Get-Item -LiteralPath $idle).LastWriteTimeUtc -ne $stamp -or
        (Test-Path -LiteralPath "$dir\veto")) {
        throw 'Process exited, resumed or received work.'
    }
}

$process = Get-Process -Id $TargetPid
try {
    # Keep the original Windows handle open through the last check and Kill().
    $null = $process.Handle
    $started = ([DateTimeOffset]$process.StartTime).ToUnixTimeMilliseconds()
    $command = (Get-CimInstance Win32_Process -Filter "ProcessId=$TargetPid").CommandLine
    $exe = [regex]::Escape($process.Path)
    $guard = [regex]::Escape(([uri](Join-Path $PSScriptRoot 'guard.mjs')).AbsoluteUri)
    if ($command -cnotmatch ('^(?:"{0}"|{0}) --import {1}\?([a-f0-9-]{{36}}) ("?)([A-Za-z]:\\[^"]+\\figwright\\server-win32-\w+-[a-f0-9]{{16}}\\node_modules\\@figwright\\mcp\\dist\\index\.mjs)\2$' -f $exe,$guard)) {
        throw 'Expected an Amy-managed Figwright child launched by this plugin.'
    }
    $id = [guid]$Matches[1]
    $entry = $Matches[3]
    if ($Stop -and $Instance -ne $id) { throw 'Run without -Stop first and supply the matching -Instance.' }
    $dir = Join-Path $env:TEMP ('amy-figwright-' + $id)
    $idle = Join-Path $dir 'idle'
    if (!(Test-Path -LiteralPath "$dir\released") -or !(Test-Path -LiteralPath $idle) -or
        (Get-Content -Raw -LiteralPath $idle) -ne "$TargetPid") {
        throw 'Client, sessions or unfinished work possible. No verified idle release.'
    }
    $stamp = (Get-Item -LiteralPath $idle).LastWriteTimeUtc
    if (([DateTime]::UtcNow - $stamp).TotalSeconds -lt 15) { throw 'Recent heartbeat or relay activity.' }
    $cpu = $process.TotalProcessorTime.Ticks
    Assert-IdleLeader
    Start-Sleep -Seconds 3
    Assert-IdleLeader
    if (!$Stop) { return "Idle stalled leader $TargetPid on $Port. No action taken. To stop add -Stop -Instance $id" }

    # Deny rename while checking again. New connections cannot enter the relay.
    $lease = [IO.File]::Open($idle, 'Open', 'Read', 'Read')
    try {
        Assert-IdleLeader
        $process.Kill()
        if (!$process.WaitForExit(3000)) { throw 'Exit not confirmed.' }
    } finally { $lease.Dispose() }
    "Stopped $TargetPid. Reconnect Figwright and verify e2e and the intended file with amy_figma_check."
} finally { $process.Dispose() }
