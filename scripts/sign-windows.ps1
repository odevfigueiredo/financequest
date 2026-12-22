# Requires PowerShell 7, a JDK, Android Build Tools and a private path outside the checkout.
param(
 [Parameter(Mandatory)][string]$Outputs,
 [string]$BuildTools = "$env:ANDROID_HOME/build-tools/36.0.0",
 [string]$Destination = (Join-Path $PSScriptRoot '../release'),
 [switch]$CreateUploadKey
)
$ErrorActionPreference='Stop'
$folder=Join-Path $env:LOCALAPPDATA 'FigueiredoMotion/FinanceQuest'
$key=Join-Path $folder 'upload.p12'
$vault=Join-Path $folder 'upload.dpapi'
$alias='financequest-upload'
$info=(Get-Content -Raw (Join-Path $PSScriptRoot '../app.json') | ConvertFrom-Json).expo
$name="FinanceQuest-$($info.version)-$($info.android.versionCode)"
New-Item -Force -ItemType Directory $folder,$Destination | Out-Null
function Assert-ToolSucceeded([string]$Tool) { if($LASTEXITCODE -ne 0){ throw "$Tool falhou ($LASTEXITCODE)." } }
try {
 if($CreateUploadKey){
  if((Test-Path $key) -or (Test-Path $vault)){ throw 'O local da chave já existe. Não será substituído.' }
  $env:FQ_STORE_PASS=[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(36))
  ConvertTo-SecureString $env:FQ_STORE_PASS -AsPlainText -Force | ConvertFrom-SecureString | Set-Content $vault
  keytool -genkeypair -alias $alias -keystore $key -storetype PKCS12 -storepass:env FQ_STORE_PASS -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=FinanceQuest, O=Figueiredo Motion, C=BR'
  Assert-ToolSucceeded 'keytool'
 }else{
  $secure=Get-Content $vault | ConvertTo-SecureString
  $env:FQ_STORE_PASS=[System.Net.NetworkCredential]::new('',$secure).Password
 }
 $out=Join-Path $Destination $name
 $bundle=Join-Path $Outputs 'bundle/release/app-release.aab'
 $apk=Join-Path $Outputs 'apk/release/app-release-unsigned.apk'
 if(!(Test-Path $apk) -or !(Test-Path $bundle)){throw 'Gere bundleRelease e assembleRelease primeiro.'}
 jarsigner -keystore $key -storepass:env FQ_STORE_PASS -signedjar "$out.aab" $bundle $alias
 Assert-ToolSucceeded 'jarsigner'
 jarsigner -verify "$out.aab"
 Assert-ToolSucceeded 'jarsigner -verify'
 & "$BuildTools/apksigner.bat" sign --ks $key --ks-key-alias $alias --ks-pass env:FQ_STORE_PASS --out "$out.apk" $apk
 Assert-ToolSucceeded 'apksigner'
 & "$BuildTools/apksigner.bat" verify --print-certs "$out.apk"
 Assert-ToolSucceeded 'apksigner verify'
 & "$BuildTools/zipalign.exe" -c -P 16 4 "$out.apk"
 Assert-ToolSucceeded 'zipalign'
 keytool -exportcert -rfc -keystore $key -storepass:env FQ_STORE_PASS -alias $alias -file "$out-upload.pem"
 Assert-ToolSucceeded 'keytool -exportcert'
 Get-FileHash "$out.apk","$out.aab" | ForEach-Object { "$($_.Hash)  $([IO.Path]::GetFileName($_.Path))" } | Set-Content (Join-Path $Destination 'SHA256SUMS.txt')
} finally {
 Remove-Item Env:FQ_STORE_PASS -ErrorAction SilentlyContinue
}
