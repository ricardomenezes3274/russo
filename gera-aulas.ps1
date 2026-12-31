# Lê aulas-novas-russo.md e papo-do-dia.md e gera novas.js e papos.js. Nada é copiado à mão.
# Uso: powershell -ExecutionPolicy Bypass -File gera-aulas.ps1
# Se um total não bater ou uma linha fugir do formato, para e não grava nada.
$ErrorActionPreference = 'Stop'
$u = New-Object Text.UTF8Encoding $false
$A = [string][char]0x301

function ConvertTo-Js($v) {
  if ($null -eq $v) { return 'null' }
  if ($v -is [string]) { return '"' + $v.Replace('\', '\\').Replace('"', '\"').Replace("`n", '\n') + '"' }
  if ($v -is [int]) { return "$v" }
  if ($v -is [Collections.IDictionary]) { return '{' + ((@($v.Keys) | ForEach-Object { "`"$_`":" + (ConvertTo-Js $v[$_]) }) -join ',') + '}' }
  return '[' + ((@($v) | ForEach-Object { ConvertTo-Js $_ }) -join ',') + ']'
}
function Format-Linha([string]$s) {
  $s = $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;')
  $s = [regex]::Replace($s, '\*\*(.+?)\*\*', '<b>$1</b>')
  [regex]::Replace($s, '(?<!\*)\*([^*]+)\*(?!\*)', '<i>$1</i>')
}
function Split-Tabela([string]$l) { , @($l.Trim().Trim('|').Split('|') | ForEach-Object { $_.Trim() }) }
# Texto corrido, listas e tabelas viram HTML, com as palavras iguais às do arquivo
function Format-Bloco($ls) {
  $h = New-Object Text.StringBuilder; $i = 0; $ls = @($ls)
  while ($i -lt $ls.Count) {
    $l = $ls[$i]
    if (-not $l.Trim()) { $i++; continue }
    if ($l.StartsWith('|')) {
      $t = @(); while ($i -lt $ls.Count -and $ls[$i].StartsWith('|')) { $t += $ls[$i]; $i++ }
      [void]$h.Append('<div class="tab"><table><thead><tr>' + (((Split-Tabela $t[0]) | ForEach-Object { "<th>$(Format-Linha $_)</th>" }) -join '') + '</tr></thead><tbody>')
      foreach ($r in $t[2..($t.Count - 1)]) { [void]$h.Append('<tr>' + (((Split-Tabela $r) | ForEach-Object { "<td>$(Format-Linha $_)</td>" }) -join '') + '</tr>') }
      [void]$h.Append('</tbody></table></div>'); continue
    }
    if ($l -match '^(- |\d+\. )') {
      $tag = if ($l.StartsWith('- ')) { 'ul' } else { 'ol' }
      [void]$h.Append("<$tag>"); while ($i -lt $ls.Count -and $ls[$i] -match '^(- |\d+\. )(.*)$') { [void]$h.Append("<li>$(Format-Linha $Matches[2])</li>"); $i++ }; [void]$h.Append("</$tag>"); continue
    }
    $p = @(); while ($i -lt $ls.Count -and $ls[$i].Trim() -and $ls[$i] -notmatch '^(\||- |\d+\. )') { $p += (Format-Linha $ls[$i].Trim()); $i++ }
    [void]$h.Append('<p>' + ($p -join '<br>') + '</p>')
  }
  $h.ToString()
}
function Get-Linhas($ls) { $t = @($ls | Where-Object { $_.StartsWith('|') }); if ($t.Count -lt 3) { throw 'tabela curta' }; foreach ($r in $t[2..($t.Count - 1)]) { , (Split-Tabela $r) } }

# ---------- aulas ----------
$partes = [ordered]@{}; $refs = [ordered]@{}; $blocos = [ordered]@{}
$txt = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'aulas-novas-russo.md'), $u).Replace("`r", '')
$pedido = [regex]::Match($txt, '(?m)^# Pedido de corre.*\n\n"(.+)"$').Groups[1].Value; if (-not $pedido) { throw 'pedido de correção' }
foreach ($s in [regex]::Split($txt, '(?m)^(?=# )')) {
  $ls = @($s.Split("`n") | Where-Object { $_ -ne '---' }); $cab = $ls[0]
  if ($cab -match '^# REFORÇO DA AULA 1, PARTE (\d): (.+)$') { $k = "b1a1.r$($Matches[1])"; $tit = $Matches[2]; $aula = 'O que eu fiz ontem'; $onde = $refs }
  elseif ($cab -match '^# (.+), PARTE \d: (.+)$') {
    $aula = $Matches[1]; $tit = $Matches[2]
    if ($s -notmatch 'Id `(b\dr|b\da\d)`, parte (?:nova )?`(p\d)`') { throw "sem id: $cab" }
    $k = "$($Matches[1]).$($Matches[2])"; $onde = $partes
  } else { continue }
  if ($onde.Contains($k)) { throw "repetida $k" }
  $fim = [regex]::Match($s, '\*\*No fim tu consegue:\*\* (.+)').Groups[1].Value; if (-not $fim) { throw "$k sem fim" }
  $sec = @{}; $nome = ''; $regraT = ''
  foreach ($l in $ls[1..($ls.Count - 1)]) {
    if ($l -match '^## (.+)$') { $nome = $Matches[1]; $conv0 = $nome; if ($nome -match '^Regra(?:: (.+))?$') { $regraT = "$($Matches[1])"; $nome = 'Regra' }; if ($nome -eq 'Texto: conversa') { $nome = 'Texto'; $sec['conv'] = 1 }; $sec[$nome] = New-Object Collections.ArrayList; continue }
    if ($nome) { [void]$sec[$nome].Add($l) }
  }
  foreach ($n in 'Prova rápida', 'Texto', 'Palavras do texto', 'Regra', 'Treino pesado', 'Ditado', 'Fala') { if (-not $sec.ContainsKey($n)) { throw "$k sem $n" } }

  $prova = @(foreach ($l in $sec['Prova rápida']) { if ($l -match '^\d+\. (.+): \*\*([^*]+)\*\*$') { , @($Matches[1], $Matches[2]) } elseif ($l.Trim()) { throw "$k prova: $l" } })
  if ($prova.Count -ne 5) { throw "$k prova tem $($prova.Count)" }
  $texto = @(foreach ($r in Get-Linhas ($sec['Texto'])) { if ($sec['conv']) { if ($r.Count -ne 3) { throw "$k texto" }; , $r } else { if ($r.Count -ne 2) { throw "$k texto" }; , @('', $r[0], $r[1]) } })
  $pq = [regex]::Match(($sec['Texto'] -join "`n"), '\*\*Pergunta geral[^*]*\*\* (.+)').Groups[1].Value
  $ops = @($sec['Texto'] | Where-Object { $_ -match '^- ' } | ForEach-Object { $_.Substring(2).Trim() })
  $certa = @($ops | Where-Object { $_.EndsWith([string][char]0x2713) }); if ($ops.Count -ne 3 -or $certa.Count -ne 1 -or -not $pq) { throw "$k pergunta geral" }
  $ops = @($certa[0].TrimEnd([char]0x2713).Trim()) + @($ops | Where-Object { $_ -ne $certa[0] })
  $pal = @(foreach ($r in Get-Linhas ($sec['Palavras do texto'])) { if ($r.Count -ne 3) { throw "$k palavras: $r" }; , $r })

  $grupos = New-Object Collections.ArrayList; $treino = New-Object Collections.ArrayList; $conta = 0; $solta = @()
  foreach ($l in $sec['Treino pesado']) {
    if (-not $l.Trim()) { continue }
    if ($l -match '^\*\*(.+):\*\*$') { [void]$grupos.Add($Matches[1].Replace('**', '')); continue }
    if ($l -match '^(\d+)\. (.*)→ \*\*([^*]+)\*\*(?: \((.*)\))?$') {
      $conta++; if ([int]$Matches[1] -ne $conta) { throw "$k treino fora de ordem: $l" }
      $e = [ordered]@{ g = $grupos.Count - 1; q = ($Matches[2].Trim() -replace '^→\s*', ''); r = $Matches[3] }
      if ($Matches[4]) { $e.n = $Matches[4] }
      $g = $grupos[$e.g]
      if ($g -match 'opções') {
        $op = @(); $m = [regex]::Match($e.q, '\(([^)]+,[^)]+)\)')
        if ($m.Success) { $op = @($m.Groups[1].Value.Split(',') | ForEach-Object { $_.Trim() }); $e.q = $e.q.Replace($m.Value, '').Trim() }
        else { $op = @([regex]::Matches($g, "[А-Яа-яЁё$A]+") | ForEach-Object { $_.Value.ToLower() }) }
        if (@($op | Where-Object { $_.ToLower() -eq $e.r.ToLower() }).Count -ne 1) { throw "$k opções sem a certa: $l" }
        $e.op = $op
      }
      [void]$treino.Add($e); continue
    }
    $solta += $l
  }
  foreach ($l in $solta) {
    if ($k -eq 'b1a4.p3' -and $l -match '^Nos exercícios 11 e 15 vale qualquer um dos três jeitos') { foreach ($n in 11, 15) { $treino[$n - 1].j = 1; $treino[$n - 1].n = $l } } else { throw "$k linha solta no treino: $l" }
  }
  $ditado = @(foreach ($l in $sec['Ditado']) { if ($l -match '^\d+\. (.+)$') { $Matches[1] } elseif ($l.Trim()) { throw "$k ditado: $l" } })
  $f = @($sec['Fala']); $modelo = ''; $i = 0; for (; $i -lt $f.Count; $i++) { if ($f[$i] -match '^Modelo pra comparar') { $modelo = (@($f[($i + 1)..($f.Count - 1)] | Where-Object { $_.Trim() }) -join ' '); $f = $f[0..($i - 1)]; break } }

  $o = [ordered]@{ aula = $aula; tit = $tit; fim = $fim.Substring(0, 1).ToUpper() + $fim.Substring(1); conv = [int]$sec['conv']; prova = $prova; texto = $texto; perg = @($pq, $ops); pal = $pal; regraT = $regraT; regra = (Format-Bloco $sec['Regra']); g = @($grupos); treino = @($treino); ditado = $ditado; fala = (Format-Bloco $f) }
  if ($modelo) { $o.modelo = $modelo }
  $onde[$k] = $o
}
$np = 0; $nt = 0; foreach ($o in $partes.Values) { $np += $o.pal.Count; $nt += $o.treino.Count }
"aulas: $($partes.Count) partes (31), $np palavras (362), $nt exercícios (541), $($refs.Count) partes de reforço (3)"
if ($partes.Count -ne 31 -or $np -ne 362 -or $nt -ne 541 -or $refs.Count -ne 3) { throw 'os totais das aulas não batem' }

# ---------- papo do dia ----------
$papos = [ordered]@{}
$txt = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'papo-do-dia.md'), $u).Replace("`r", '')
foreach ($s in [regex]::Split($txt, '(?m)^(?=#{1,2} )')) {
  if ($s -notmatch '^## \d+\. (.+)') { continue }; $tit = $Matches[1]
  $m = [regex]::Match($s, 'Parte `([^`]+)`\. \*\*Palavra-cola:\*\* (.+?) = (.+)'); $q = [regex]::Match($s, '\*\*Pergunta:\*\* (.+?) \((.+)\)\s'); if (-not $m.Success -or -not $q.Success) { throw "papo $tit" }
  $fr = @(foreach ($r in Get-Linhas ($s.Split("`n"))) { , $r }); if ($fr.Count -ne 5) { throw "papo $tit tem $($fr.Count) frases" }
  $k = $m.Groups[1].Value; if (-not $partes.Contains($k) -or $papos.Contains($k)) { throw "papo sem parte: $k" }
  $papos[$k] = [ordered]@{ tit = $tit; cola = @($m.Groups[2].Value, $m.Groups[3].Value); fr = $fr; perg = @($q.Groups[1].Value, $q.Groups[2].Value) }
}
$rec = @([regex]::Match($txt, '(?m)^# Só reconhecer.*\n\n(.+)$').Groups[1].Value.Split(',') | ForEach-Object { $_.Trim() })
$nf = 0; foreach ($o in $papos.Values) { $nf += $o.fr.Count }
"papos: $($papos.Count) (31), $nf frases (155), $($papos.Count) perguntas (31), $($rec.Count) só reconhecer"
if ($papos.Count -ne 31 -or $nf -ne 155) { throw 'os totais dos papos não batem' }

$aviso = "// Gerado por gera-aulas.ps1. Não edita aqui: muda o .md e roda o script.`n"
$sb = New-Object Text.StringBuilder; [void]$sb.Append($aviso + "const PEDIDO_CORRECAO = $(ConvertTo-Js $pedido);`nconst NOVAS = {`n")
foreach ($k in $partes.Keys) { [void]$sb.Append("`"$k`":" + (ConvertTo-Js $partes[$k]) + ",`n") }
[void]$sb.Append("};`n// Reforço opcional da aula 1`nconst REFORCO = {`n"); foreach ($k in $refs.Keys) { [void]$sb.Append("`"$k`":" + (ConvertTo-Js $refs[$k]) + ",`n") }; [void]$sb.Append("};`n")
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'novas.js'), $sb.ToString(), $u)
$sb = New-Object Text.StringBuilder; [void]$sb.Append($aviso + "const PAPOS = {`n"); foreach ($k in $papos.Keys) { [void]$sb.Append("`"$k`":" + (ConvertTo-Js $papos[$k]) + ",`n") }
[void]$sb.Append("};`n// Aparecem na aula, mas não viram card novo`nconst SO_RECONHECER = $(ConvertTo-Js $rec);`n"); [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'papos.js'), $sb.ToString(), $u)
'gravado: novas.js e papos.js'
