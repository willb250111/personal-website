#!/bin/bash
# Stops an agent editing files outside its own folders.
# Usage: own-files.sh allowed/ ... ['!blocked/' ...]
FILE=$(jq -er '.tool_input.file_path') || { echo "Blocked: no file path (is jq installed?)" >&2; exit 2; }
FILE="${FILE//\\//}"; ROOT="${CLAUDE_PROJECT_DIR//\\//}"
FILE="${FILE#"$ROOT"/}"
[[ "$FILE" == *..* ]] && { echo "Blocked: '..' in path" >&2; exit 2; }
ok=1
for p in "$@"; do
  if [[ "$p" == !* ]]; then
    [[ "$FILE" == "${p#!}"* ]] && { ok=1; break; }
  elif [[ "$FILE" == "$p"* ]]; then ok=0; fi
done
[ $ok -eq 0 ] && exit 0
echo "Blocked: $FILE is outside your owned files. Report this to the lead." >&2
exit 2
