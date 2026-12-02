#!/usr/bin/env bash
# Descarga los archivos del recorte con IA que se publican junto a la app (carpeta ia/ del artifact).
# No se guardan en git por su tamaño (unos 25 MB). Ejecutar desde apps/custodia/ia.
set -euo pipefail
cd "$(dirname "$0")"
tmp=$(mktemp -d)
(cd "$tmp" && npm pack onnxruntime-web@1.17.3 >/dev/null && tar xzf onnxruntime-web-1.17.3.tgz)
cp "$tmp/package/dist/ort-wasm-simd.wasm" "$tmp/package/dist/ort-wasm.wasm" .
curl -sSL -o u2netp.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx
rm -rf "$tmp"
sha256sum -c SHA256SUMS
# el modelo se publica como JSON (base64) porque los artifacts no sirven .onnx
python3 -c "import base64,json;b=open('u2netp.onnx','rb').read();json.dump({'modelo':'u2netp','licencia':'Apache-2.0 (U-2-Net, Qin et al.)','bytes':len(b),'b64':base64.b64encode(b).decode()},open('u2netp.json','w'))"
