#!/bin/sh
# Vercel Ignored Build Step
# Exit 0  => SKIP build/deploy (somente arquivos de contexto/documentacao foram alterados)
# Exit 1  => PROCEED with build/deploy (codigo-fonte, config ou caso incerto)

set -u

BASE_SHA="${VERCEL_GIT_PREVIOUS_SHA:-}"

# Primeira publicacao da branch ou SHA anterior indisponivel no shallow clone -> fazer build por seguranca
if [ -z "$BASE_SHA" ]; then
  echo "[vercel-ignore] VERCEL_GIT_PREVIOUS_SHA vazio -> prosseguindo com build."
  exit 1
fi

if ! git cat-file -e "${BASE_SHA}^{commit}" 2>/dev/null; then
  git fetch --quiet --depth=50 origin "$BASE_SHA" 2>/dev/null || true
fi

if ! git cat-file -e "${BASE_SHA}^{commit}" 2>/dev/null; then
  echo "[vercel-ignore] Commit base $BASE_SHA fora do shallow clone -> prosseguindo com build."
  exit 1
fi

# Compara tudo desde o ultimo deploy bem-sucedido EXCETO contexto e docs de governanca
if git diff --quiet "$BASE_SHA" HEAD -- . \
  ':(exclude)parvus-context' \
  ':(exclude)AGENTS.md' \
  ':(exclude)CLAUDE.md' \
  ':(exclude)README.md' \
  ':(exclude)DOCUMENTACAO_SISTEMA.md' \
  ':(exclude)MANUAL_DE_IMPLEMENTACAO_INDUSTRIAL.md'; then
  echo "[vercel-ignore] Apenas parvus-context/ ou docs alterados desde $BASE_SHA -> PULANDO deploy."
  exit 0
fi

echo "[vercel-ignore] Alteracoes de codigo/sistema detectadas -> prosseguindo com build."
exit 1
