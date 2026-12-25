// Auto Move operates on final submission IDs, never a live shortlist or a stem wildcard.
export function finalizedPhotos(gallery) {
  const ids=new Set(gallery.finalizedRecord?.photoIds ?? gallery.selectedIds ?? []);
  return gallery.photos.filter(p=>ids.has(p.id));
}

export function movePlan(photos) {
  const entries=[], seen=new Set();
  for(const photo of photos) {
    const parts=String(photo.relativePath || photo.originalFilename || '').split(/[\\/]/);
    // webkitRelativePath includes the chosen root. Individual uploads use Uploaded/name.
    if(parts.some(part=>!part || /[\x00-\x1f<>:"|?*]|[. ]$/.test(part) ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)))continue;
    if(parts.length>1)parts.shift();
    const name=parts.at(-1);
    if((photo.originalFilename && name!==photo.originalFilename) ||
      !/\.(jpe?g|jfif|png|webp|heic|heif|avif|tiff?|bmp|gif|dng|cr[23]|nef|arw|orf|rw2|raf|pef|srw|raw)$/i.test(name) ||
      parts[0].toLowerCase()==='client_selected_photos' || !/^[a-f0-9]{64}$/i.test(photo.contentHash)) continue;
    const path=parts.join('/');
    if(seen.has(path))continue;
    seen.add(path);
    entries.push({path,hash:photo.contentHash.toLowerCase()});
  }
  return {entries,skipped:photos.length-entries.length};
}

const macBody = `#!/bin/bash
# Run from the original upload root. Compatible with Bash 3.2.
set -u
PATH=/usr/bin:/bin
export PATH
cd -P -- "$(dirname -- "$0")" || exit 1
out=./Client_Selected_Photos
if [[ -L "$out" ]] || ! mkdir -p "$out"; then echo "Cannot create a safe output folder."; exit 1; fi
moved=0
failed=0
move_one(){
  local hash="$1" rest="$2" from=. to="$out" piece src dst actual
  while [[ "$rest" == */* ]]; do
    piece=\${rest%%/*}
    rest=\${rest#*/}
    from="$from/$piece"
    to="$to/$piece"
    [[ ! -L "$from" && -d "$from" && ! -L "$to" ]] || return 1
    mkdir -p "$to" || return 1
  done
  src="$from/$rest"
  dst="$to/$rest"
  [[ -f "$src" && ! -L "$src" && ! -e "$dst" && ! -L "$dst" ]] || return 1
  actual=$(shasum -a 256 < "$src") || return 1
  [[ "\${actual%% *}" == "$hash" ]] || return 1
  mv -n "$src" "$dst" || return 1
  [[ ! -e "$src" && -f "$dst" ]]
}
run(){
  if move_one "$1" "$2"; then moved=$((moved+1))
  else failed=$((failed+1)); printf 'Skipped: %s\\n' "$2"; fi
}
`;

// Fixed PowerShell program. Paths from the gallery are decoded as JSON data only.
// File.Move refuses an existing target, including a collision after our initial check.
const windowsBody = `
$ErrorActionPreference='Stop';
$base=[IO.Path]::GetDirectoryName($env:RWS_SELF);
function CheckDir($dir){
  if(([IO.File]::GetAttributes($dir) -band [IO.FileAttributes]::ReparsePoint) -ne 0){throw 'Linked folder'}
};
function MakeDir($dir){[void][IO.Directory]::CreateDirectory($dir); CheckDir $dir};
$out=[IO.Path]::Combine($base,'Client_Selected_Photos');
MakeDir $out;
$moved=0; $failed=0;
foreach($line in [IO.File]::ReadLines($env:RWS_SELF)){
  if(-not $line.StartsWith('::PHOTO ')){continue};
  $item=ConvertFrom-Json -InputObject ([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($line.Substring(8))));
  try{
    $parts=$item.path.Split('/');
    $from=$base; $to=$out;
    for($i=0;$i -lt ($parts.Length-1);$i++){
      $from=[IO.Path]::Combine($from,$parts[$i]); CheckDir $from;
      $to=[IO.Path]::Combine($to,$parts[$i]); MakeDir $to
    };
    $src=[IO.Path]::Combine($from,$parts[-1]); $dst=[IO.Path]::Combine($to,$parts[-1]);
    CheckDir $src;
    if([IO.File]::Exists($dst) -or [IO.Directory]::Exists($dst)){throw 'Destination exists'};
    $stream=[IO.File]::OpenRead($src);
    try{
      $alg=[Security.Cryptography.SHA256]::Create();
      try{$actual=[BitConverter]::ToString($alg.ComputeHash($stream)).Replace('-','')}finally{$alg.Dispose()}
    }finally{$stream.Dispose()};
    if($actual -ne $item.hash){throw 'Original changed'};
    [IO.File]::Move($src,$dst); $moved++
  }catch{$failed++; Write-Host ('Skipped: '+$item.path+' - '+$_.Exception.Message)}
};
Write-Host ('Moved: '+$moved+'   Skipped: '+$failed);
if($failed){exit 2}
`.trim().replace(/\s*\n\s*/g,' ');

export function generateAutoMoveScript(client, photos, os='bat'){
  const {entries,skipped}=movePlan(photos);
  if(!entries.length)throw Error('No verified photo paths. Check the uploaded originals and file hashes.');
  const name=String(client||'Client').replace(/[^\p{L}\p{N}_-]+/gu,'_').slice(0,80)+'_Move_Selected';
  if(os==='bat'){
    const rows=entries.map(item=>'::PHOTO '+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(item)))));
    const lines=['@echo off','setlocal DisableDelayedExpansion','set "RWS_SELF=%~f0"',
      'echo Selected files: '+entries.length+'   Excluded from selection: '+skipped,
      '"%SystemRoot%\\System32\\WindowsPowerShell\\v1.0\\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command "'+windowsBody+'"',
      'set "RWS_RESULT=%errorlevel%"','if not "%RWS_RESULT%"=="0" echo Check skipped files or errors above.',
      'if not defined RWS_TEST pause','exit /b %RWS_RESULT%',...rows,''];
    return {filename:name+'.bat',content:lines.join('\r\n'),skipped};
  }
  const quote=s=>"'"+s.replaceAll("'","'\\''")+"'";
  const lines=entries.map(item=>'run '+item.hash+' '+quote(item.path));
  return {filename:name+'.command',skipped,content:macBody+lines.join('\n')+
    '\necho "Moved: $moved   Skipped: $failed   Excluded from selection: '+skipped+'"\n[[ "$failed" -eq 0 ]] || exit 2\n'};
}
