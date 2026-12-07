# Sends each given file or folder to the Recycle Bin, and does nothing else.
# powershell -NoProfile -File .claude/recycle.ps1 <path>...
Add-Type -AssemblyName Microsoft.VisualBasic
foreach ($path in $args) {
  $full = (Resolve-Path -LiteralPath $path).ProviderPath
  if (Test-Path -LiteralPath $full -PathType Container) {
    [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($full, 'OnlyErrorDialogs', 'SendToRecycleBin')
  } else {
    [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($full, 'OnlyErrorDialogs', 'SendToRecycleBin')
  }
}
