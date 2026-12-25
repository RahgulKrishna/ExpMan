# Makes the signing key for the Expense Manager Android app. Run it ONCE.
# Every version must be signed with the same key, or phones refuse the update. Keep a copy of the folder somewhere safe,
# and never put it on GitHub except as the two secrets it names.
param([string]$Folder = (Join-Path $HOME 'ExpenseManager-key'))
$ErrorActionPreference = 'Stop'

if (Test-Path $Folder) { Write-Host "A key folder is already there: $Folder" ; Write-Host 'Nothing was changed. Use the files in it.'; exit 1 }
$keytool = (Get-Command keytool -ErrorAction SilentlyContinue).Source
if (-not $keytool -and $env:JAVA_HOME) { $keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe' }
if (-not $keytool -or -not (Test-Path $keytool)) { Write-Host 'Java (keytool) was not found on this computer.'; exit 1 }

$bytes = New-Object byte[] 24
$random = [Security.Cryptography.RandomNumberGenerator]::Create()
$random.GetBytes($bytes)
$password = -join ($bytes | ForEach-Object { $_.ToString('x2') })

New-Item -ItemType Directory $Folder | Out-Null
$store = Join-Path $Folder 'expense-manager.keystore'
$env:EXPMAN_PASS = $password
# keytool talks on the error stream even when all is well, so its exit code decides
$ErrorActionPreference = 'Continue'
& $keytool -genkeypair -keystore $store -storetype PKCS12 -alias expman -keyalg RSA -keysize 4096 -validity 18250 -dname 'CN=Expense Manager' -storepass:env EXPMAN_PASS
$code = $LASTEXITCODE
$ErrorActionPreference = 'Stop'
Remove-Item Env:\EXPMAN_PASS
if ($code -ne 0 -or -not (Test-Path $store)) { Write-Host 'The key could not be made.'; exit 1 }

[IO.File]::WriteAllText((Join-Path $Folder 'EXPMAN_KEYSTORE.txt'), [Convert]::ToBase64String([IO.File]::ReadAllBytes($store)))
[IO.File]::WriteAllText((Join-Path $Folder 'EXPMAN_KEYSTORE_PASSWORD.txt'), $password)
Write-Host "Done. The key is in $Folder"
Write-Host 'Now add two secrets on GitHub, each named like its file, with all of the text in the file as the value:'
Write-Host '  EXPMAN_KEYSTORE'
Write-Host '  EXPMAN_KEYSTORE_PASSWORD'
Write-Host 'Page: https://github.com/RahgulKrishna/ExpMan/settings/secrets/actions'
