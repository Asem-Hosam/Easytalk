$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root
$env:PATH = "$Root\.php83;$env:PATH"
& "$Root\.php83\php.exe" artisan serve --host=127.0.0.1 --port=8090
