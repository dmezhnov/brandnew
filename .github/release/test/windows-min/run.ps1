# Runs in the guest at the first logon (autounattend.xml): the tests of every target in t\ of
# the disk $cd. Reports to the serial port, which is the log of the CI job, and turns off.
param($cd)
$mark = "brandnew-min"
$port = New-Object System.IO.Ports.SerialPort COM1,115200
$port.Open()
function Say($s) { $port.Write("$s`r`n") }

# Runs a program, reports its output and returns whether it exited with 0.
function Test($exe, $dir, $seconds) {
  $i = New-Object System.Diagnostics.ProcessStartInfo
  $i.FileName = $exe; $i.WorkingDirectory = $dir
  $i.UseShellExecute = $false; $i.RedirectStandardOutput = $true; $i.RedirectStandardError = $true
  $i.EnvironmentVariables["TEMP"] = "C:\w"; $i.EnvironmentVariables["TMP"] = "C:\w"
  try { $p = [System.Diagnostics.Process]::Start($i) } catch { Say "did not start: $_"; return $false }
  $o = $p.StandardOutput.ReadToEndAsync(); $e = $p.StandardError.ReadToEndAsync()
  if (-not $p.WaitForExit($seconds * 1000)) { $p.Kill(); Say "still running after $seconds s"; return $false }
  $p.WaitForExit()
  Say ("{0}{1}exit 0x{2:X}" -f $o.Result, $e.Result, $p.ExitCode)
  return $p.ExitCode -eq 0
}

try {
  # No window about a program that crashes or lacks a DLL: nobody would close it.
  Set-ItemProperty HKLM:\SYSTEM\CurrentControlSet\Control\Windows ErrorMode 2
  $v = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion"
  Say "$mark system $($v.ProductName) $($v.CurrentBuild).$($v.UBR)"
  mkdir C:\t, C:\w | Out-Null
  foreach ($target in Get-ChildItem "$cd\t") {
    $dir = "C:\t\$($target.Name)"
    Copy-Item $target.FullName $dir -Recurse
    $passed = 0
    foreach ($exe in Get-ChildItem "$dir\*.exe" -Exclude new.exe, brandnew.exe) {
      Say "== $($target.Name) $($exe.Name)"
      if (Test $exe.FullName $dir 900) { $passed++ } else { Say "FAILED $($target.Name) $($exe.Name)" }
    }
    Say "$mark $($target.Name) passed $passed"
  }
} catch { Say "run.ps1 failed: $_" }
$port.Close()
Stop-Computer -Force
