#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# BASE API — API SOURCE GENERATOR
#
# Gera:
#   ./api_source.txt
#
# Objetivo:
#   Criar uma fotografia completa da arquitetura, código,
#   lógica, rotas, fluxo e banco da base_api.
#
# Mantidos:
#   - código da aplicação
#   - package.json
#   - testes
#   - prisma/schema.prisma
#   - prisma.config.ts
#   - configuração/client do banco
#   - inicialização do banco
#
# Ignorados:
#   - .env / secrets
#   - node_modules
#   - .git
#   - documentação interna do Prisma (.agents)
#   - migrations do Prisma
#   - client/generated do Prisma
#   - arquivos de auditoria/source anteriores
#   - package-lock e locks
# ============================================================

ROOT="$(pwd)"
OUT="$ROOT/api_source.txt"

# ------------------------------------------------------------
# Arquivos/diretórios inúteis para a análise da API
# ------------------------------------------------------------

is_ignored() {
    local f="$1"

    case "$f" in
        ./node_modules/*|./.git/*)
            return 0 ;;
        ./.agents/*)
            return 0 ;;
        ./prisma/migrations/*|./prisma/generated/*|./prisma/.generated/*)
            return 0 ;;
        ./.env|./.env.*)
            return 0 ;;
        ./package-lock.json|./yarn.lock|./pnpm-lock.yaml|./bun.lockb)
            return 0 ;;
        ./api_source.txt|./base_api_source.txt)
            return 0 ;;
        ./base_api_analyzer.py|./base_api_map.json|./base_api_map.mmd|./base_api_summary.txt)
            return 0 ;;
        ./skills-lock.json|./.si.json)
            return 0 ;;
        *)
            return 1 ;;
    esac
}

# ------------------------------------------------------------
# Só incluir arquivos relevantes para entender a API.
# ------------------------------------------------------------

is_relevant() {
    local f="$1"

    case "$f" in
        *.js|*.cjs|*.mjs|*.ts|*.tsx|*.jsx)
            return 0 ;;
        *.prisma)
            # Só schema.prisma
            [[ "$f" == "./prisma/schema.prisma" ]] && return 0
            return 1 ;;
        ./package.json|./Dockerfile|./docker-compose.yml|./compose.yml|./.gitignore)
            return 0 ;;
        *)
            return 1 ;;
    esac
}

# ------------------------------------------------------------
# Categoria lógica do arquivo.
# ------------------------------------------------------------

category() {
    local f="$1"

    case "$f" in
        ./index.js)
            echo "ENTRYPOINT" ;;
        ./src/api.js)
            echo "APPLICATION / HTTP SERVER" ;;
        ./src/routes/*)
            echo "ROUTES" ;;
        ./src/controllers/*)
            echo "CONTROLLERS" ;;
        ./src/services/*)
            echo "SERVICES / BUSINESS LOGIC" ;;
        ./src/middlewares/*)
            echo "MIDDLEWARES" ;;
        ./src/schemas/*)
            echo "SCHEMAS / VALIDATION" ;;
        ./src/config/*|./prisma.config.ts)
            echo "CONFIGURATION" ;;
        ./src/database/*|./prisma/schema.prisma)
            echo "DATABASE / PERSISTENCE" ;;
        ./src/errors/*)
            echo "ERROR SYSTEM" ;;
        ./src/utils/*)
            echo "UTILITIES" ;;
        ./tests/*|./test-*.js)
            echo "TESTS" ;;
        ./init-db.js)
            echo "DATABASE INITIALIZATION" ;;
        ./package.json)
            echo "PROJECT METADATA / DEPENDENCIES" ;;
        *)
            echo "OTHER RELEVANT SOURCE" ;;
    esac
}

# ------------------------------------------------------------
# Lista de arquivos relevantes.
# ------------------------------------------------------------

get_files() {
    find . -type f -print0 |
        while IFS= read -r -d '' f; do
            is_ignored "$f" && continue
            is_relevant "$f" || continue
            printf '%s\n' "$f"
        done |
        sort
}

# ------------------------------------------------------------
# Conta estatísticas.
# ------------------------------------------------------------

FILES="$(get_files)"
FILE_COUNT="$(printf '%s\n' "$FILES" | sed '/^$/d' | wc -l | tr -d ' ')"

SOURCE_FILES="$(printf '%s\n' "$FILES" | grep -E '\.(js|cjs|mjs|ts|tsx|jsx|prisma)$' || true)"
TOTAL_LINES=0

while IFS= read -r f; do
    [[ -z "$f" ]] && continue
    [[ -f "$f" ]] || continue
    L="$(wc -l < "$f" | tr -d ' ')"
    TOTAL_LINES=$((TOTAL_LINES + L))
done <<< "$SOURCE_FILES"

# ------------------------------------------------------------
# Geração.
# ------------------------------------------------------------

{
cat <<EOF
================================================================
                    BASE API — API SOURCE
================================================================

Projeto:
  $ROOT

Gerado em:
  $(date '+%Y-%m-%d %H:%M:%S %z')

Objetivo:
  Documento completo para análise da arquitetura, lógica,
  dependências, fluxo HTTP, serviços, persistência e testes
  da API.

Arquivos relevantes:
  $FILE_COUNT

Linhas de código/source:
  $TOTAL_LINES

================================================================
1. ESCOPO DA ANÁLISE
================================================================

Incluído:
  - entrypoint
  - inicialização HTTP
  - configuração
  - rotas
  - middlewares
  - schemas/validação
  - controllers
  - services/business logic
  - utilities
  - sistema de erros
  - banco/configuração do banco
  - prisma/schema.prisma
  - inicialização do banco
  - package.json
  - testes

Prisma:
  SOMENTE prisma/schema.prisma e arquivos de configuração/
  acesso ao banco usados diretamente pela aplicação.

Ignorado:
  - .agents/skills do Prisma
  - prisma/migrations
  - Prisma generated/client
  - node_modules
  - .git
  - .env e secrets
  - package-lock/yarn/pnpm/bun locks
  - arquivos de auditoria/source anteriores
  - arquivos auxiliares de análise

================================================================
2. MAPA DE ARQUIVOS
================================================================

EOF

printf '%s\n' "$FILES" | while IFS= read -r f; do
    [[ -z "$f" ]] && continue
    printf '%-35s | %s\n' "${f#./}" "$(category "$f")"
done

cat <<'EOF'

================================================================
3. ÁRVORE DA APLICAÇÃO
================================================================

EOF

if command -v tree >/dev/null 2>&1; then
    tree -a \
      -I 'node_modules|.git|.agents|migrations|generated|.generated|.env|package-lock.json|yarn.lock|pnpm-lock.yaml|bun.lockb|api_source.txt|base_api_source.txt|base_api_analyzer.py|base_api_map.json|base_api_map.mmd|base_api_summary.txt|skills-lock.json|.si.json' \
      .
else
    printf '%s\n' "$FILES"
fi

cat <<'EOF'

================================================================
4. PACKAGE.JSON
================================================================

EOF

if [[ -f package.json ]]; then
    cat package.json
else
    echo "[package.json não encontrado]"
fi

cat <<'EOF'

================================================================
5. ENTRYPOINT — index.js
================================================================

EOF

if [[ -f index.js ]]; then
    cat index.js
else
    echo "[index.js não encontrado]"
fi

cat <<'EOF'

================================================================
6. APPLICATION — src/api.js
================================================================

EOF

if [[ -f src/api.js ]]; then
    cat src/api.js
else
    echo "[src/api.js não encontrado]"
fi

cat <<'EOF'

================================================================
7. CONFIGURATION
================================================================

Arquivos de configuração usados pela aplicação:

EOF

printf '%s\n' "$FILES" |
    grep -E '^(\./src/config/|\./prisma\.config\.ts$)' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
8. DATABASE / PERSISTENCE
================================================================

Nesta seção entram SOMENTE os componentes que explicam como
a aplicação conversa com o banco e como as tabelas/modelos
estão definidos.

EOF

for f in \
    ./src/config/database.client.js \
    ./src/database/init.js \
    ./prisma/schema.prisma \
    ./init-db.js
do
    if [[ -f "$f" ]]; then
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    fi
done

cat <<'EOF'

================================================================
9. ROUTES / ENDPOINTS
================================================================

EOF

printf '%s\n' "$FILES" |
    grep '^./src/routes/' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

echo
echo "---------------- ROTAS DETECTADAS ----------------"

grep -RInE \
    'router\.(get|post|put|patch|delete|options|head|use)|app\.(get|post|put|patch|delete|options|head|use)' \
    src index.js 2>/dev/null || true

cat <<'EOF'

================================================================
10. MIDDLEWARES
================================================================

EOF

printf '%s\n' "$FILES" |
    grep '^./src/middlewares/' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
11. SCHEMAS / VALIDATION
================================================================

EOF

printf '%s\n' "$FILES" |
    grep '^./src/schemas/' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
12. CONTROLLERS
================================================================

EOF

printf '%s\n' "$FILES" |
    grep '^./src/controllers/' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
13. SERVICES / BUSINESS LOGIC
================================================================

EOF

printf '%s\n' "$FILES" |
    grep '^./src/services/' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
14. UTILITIES
================================================================

EOF

printf '%s\n' "$FILES" |
    grep '^./src/utils/' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
15. ERROR SYSTEM
================================================================

EOF

printf '%s\n' "$FILES" |
    grep '^./src/errors/' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
16. DATABASE / OTHER INITIALIZATION
================================================================

EOF

if [[ -f init-db.js ]]; then
    echo "init-db.js:"
    echo
    cat init-db.js
fi

cat <<'EOF'

================================================================
17. TESTS
================================================================

EOF

printf '%s\n' "$FILES" |
    grep -E '^./tests/|^./test-.*\.js$' |
    while IFS= read -r f; do
        echo
        echo "------------------------------------------------------------"
        echo "FILE: ${f#./}"
        echo "------------------------------------------------------------"
        cat "$f"
    done

cat <<'EOF'

================================================================
18. IMPORT / REQUIRE MAP
================================================================

Mapa estático das dependências entre os arquivos da aplicação.

EOF

grep -RInE \
    "require\(['\"][^'\"]+['\"]\)|from ['\"][^'\"]+['\"]|import ['\"][^'\"]+['\"]" \
    src index.js init-db.js test-db.js test-user.js tests 2>/dev/null || true

cat <<'EOF'

================================================================
19. ENVIRONMENT REFERENCES
================================================================

Somente nomes de variáveis são registrados.
Valores do .env NÃO são incluídos.

EOF

grep -RhoE \
    'process\.env\.[A-Z][A-Z0-9_]+' \
    src index.js init-db.js prisma.config.ts 2>/dev/null |
    sed 's/process\.env\.//' |
    sort -u || true

cat <<'EOF'

================================================================
20. DATABASE MODEL SUMMARY
================================================================

Resumo textual do schema Prisma para facilitar a análise.

EOF

if [[ -f prisma/schema.prisma ]]; then
    echo "Models:"
    grep -nE '^[[:space:]]*model[[:space:]]+[A-Za-z0-9_]+' prisma/schema.prisma || true
    echo
    echo "Enums:"
    grep -nE '^[[:space:]]*enum[[:space:]]+[A-Za-z0-9_]+' prisma/schema.prisma || true
    echo
    echo "Relations:"
    grep -nE '@relation|references:|fields:' prisma/schema.prisma || true
else
    echo "[schema.prisma não encontrado]"
fi

cat <<'EOF'

================================================================
21. COMPLETE SOURCE CODE
================================================================

A partir daqui está o código-fonte dos arquivos relevantes,
organizado por categoria.

EOF

# Ordem deliberada para facilitar leitura do fluxo.
ORDERED_FILES=(
    ./index.js
    ./package.json
    ./prisma.config.ts
    ./src/api.js
)

for f in "${ORDERED_FILES[@]}"; do
    if [[ -f "$f" ]]; then
        echo
        echo "================================================================"
        echo "FILE: ${f#./}"
        echo "CATEGORY: $(category "$f")"
        echo "================================================================"
        cat "$f"
    fi
done

# Demais arquivos, sem duplicar os quatro acima.
printf '%s\n' "$FILES" |
while IFS= read -r f; do
    [[ -z "$f" ]] && continue

    case "$f" in
        ./index.js|./package.json|./prisma.config.ts|./src/api.js)
            continue ;;
    esac

    echo
    echo "================================================================"
    echo "FILE: ${f#./}"
    echo "CATEGORY: $(category "$f")"
    echo "================================================================"

    cat "$f"
done

cat <<EOF

================================================================
22. END OF API SOURCE
================================================================

Arquivos analisados : $FILE_COUNT
Linhas source       : $TOTAL_LINES

Este documento foi gerado automaticamente a partir da estrutura
atual da base_api.

================================================================
EOF

} > "$OUT"

echo
echo "============================================================"
echo "✅ API SOURCE GERADO"
echo "============================================================"
echo
echo "Arquivo:"
echo "  $OUT"
echo
echo "Arquivos analisados:"
echo "  $FILE_COUNT"
echo
echo "Linhas de source:"
echo "  $TOTAL_LINES"
echo
echo "Prisma:"
echo "  ✓ prisma/schema.prisma"
echo "  ✓ prisma.config.ts"
echo "  ✓ database.client.js"
echo "  ✓ database/init.js"
echo "  ✗ .agents/skills"
echo "  ✗ migrations"
echo "  ✗ generated"
echo "  ✗ .env"
echo
echo "Agora envie o conteúdo de:"
echo "  api_source.txt"
echo "============================================================"
