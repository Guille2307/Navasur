param(
  [int]$ViewportWidth = 1440,
  [int]$ViewportHeight = 1100
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$artifactDir = Join-Path $repoRoot 'tmp\e2e\home-comparison'
$image = 'mcr.microsoft.com/playwright:v1.66.0-noble'

New-Item -ItemType Directory -Force -Path $artifactDir | Out-Null
docker pull $image

docker run --rm --init --ipc=host `
  --add-host=host.docker.internal:host-gateway `
  -e "HTML_URL=http://host.docker.internal:8000/" `
  -e "ANGULAR_URL=http://host.docker.internal:4200/" `
  -e "VIEWPORT_WIDTH=$ViewportWidth" `
  -e "VIEWPORT_HEIGHT=$ViewportHeight" `
  -e 'ARTIFACT_DIR=/work/tmp/e2e/home-comparison' `
  -v "${repoRoot}:/work" `
  -w /work `
  $image `
  bash -lc 'npm install --prefix /tmp/navasur-playwright --no-save playwright@1.66.0 && NODE_PATH=/tmp/navasur-playwright/node_modules node tests/e2e/home-visual.cjs'
