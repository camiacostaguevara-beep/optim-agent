#!/usr/bin/env bash
# Archivos del recorte con IA para el fondo C.A.G de las fotos de los vendedores:
# el motor onnxruntime-web 1.17.3 (ort.min.js y sus .wasm) y el modelo U²-Net pequeño (u2netp, Apache 2.0) en JSON.
# Son los mismos de Custodia más ort.min.js. No se guardan en git por su tamaño (unos 27 MB). Ejecutar desde cualquier carpeta.
set -euo pipefail
cd "$(dirname "$0")"
bash ../../custodia/ia/descargar.sh
cp ../../custodia/ia/ort-wasm-simd.wasm ../../custodia/ia/ort-wasm.wasm ../../custodia/ia/u2netp.json .
tmp=$(mktemp -d)
(cd "$tmp" && npm pack onnxruntime-web@1.17.3 >/dev/null && tar xzf onnxruntime-web-1.17.3.tgz)
cp "$tmp/package/dist/ort.min.js" .
rm -rf "$tmp"
sha256sum -c SHA256SUMS
