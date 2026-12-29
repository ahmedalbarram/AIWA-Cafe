param([Parameter(Mandatory)][ValidateRange(1,4)][int]$Batch)
$ErrorActionPreference='Stop'
$blender=if($env:BLENDER_PATH){$env:BLENDER_PATH}else{'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe'}
$groups=@{1='short mug tea tall';2='juice cooler shake bottle can';3='waffle molten slice scoop';4='filling sandwich croafel'}
& $blender --background --factory-startup --python-exit-code 1 --python scripts/film-models.py -- $Batch
if($LASTEXITCODE){throw 'Blender failed'}
foreach($key in $groups[$Batch].Split(' ')){
  $inputFile="assets/source/film/$key.glb"
  $outputFile="public/product/$key.glb"
  & node node_modules/@gltf-transform/cli/bin/cli.js meshopt $inputFile $outputFile --level medium
  if($LASTEXITCODE){throw "Meshopt failed for $key"}
  Write-Output "$key $((Get-Item $inputFile).Length) -> $((Get-Item $outputFile).Length)"
}
