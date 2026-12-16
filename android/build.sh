#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
if [[ $# -ne 4 ]]; then
  printf 'Usage: %s BUILD_TOOLS_DIR ANDROID_JAR KEYSTORE KEY_ALIAS\n' "$0" >&2
  exit 2
fi

tools_dir="$(realpath "$1")"
android_jar="$(realpath "$2")"
keystore="$(realpath "$3")"
alias="$4"
build_dir="$(realpath -m build)"
output="$build_dir/LLM-Explorer-v1.0.0.apk"
source_file=src/io/github/induchetkuri25/llmexplorer/MainActivity.java

stage="$(mktemp -d "$PWD/.build.XXXXXX")"
trap 'rm -rf -- "$stage"' EXIT
mkdir -p "$build_dir" "$stage/res/drawable-nodpi" "$stage/assets/site" "$stage/classes" "$stage/dex"
cp ../assets/icon-192.png "$stage/res/drawable-nodpi/explorer.png"
cp -r ../css ../js ../data ../assets "$stage/assets/site/"
cp ../*.html ../manifest.webmanifest "$stage/assets/site/"

"$tools_dir/aapt2" compile --dir "$stage/res" -o "$stage/resources.zip"
"$tools_dir/aapt2" link -I "$android_jar" --manifest AndroidManifest.xml \
  -A "$stage/assets" -o "$stage/unsigned.apk" "$stage/resources.zip"
javac --release 8 -classpath "$android_jar" -d "$stage/classes" "$source_file"
mapfile -d '' classes < <(find "$stage/classes" -name '*.class' -print0)
"$tools_dir/d8" --min-api 23 --lib "$android_jar" --output "$stage/dex" "${classes[@]}"
(cd "$stage/dex" && zip -q "$stage/unsigned.apk" classes.dex)
"$tools_dir/zipalign" -f 4 "$stage/unsigned.apk" "$stage/aligned.apk"
"$tools_dir/apksigner" sign --ks "$keystore" --ks-key-alias "$alias" \
  --out "$stage/signed.apk" "$stage/aligned.apk"
"$tools_dir/apksigner" verify "$stage/signed.apk"
mv -- "$stage/signed.apk" "$output"
printf '%s\n' "$output"
