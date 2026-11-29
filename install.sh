#!/bin/sh
# Copyright (C) 2026 OPC History contributors. SPDX-License-Identifier: GPL-3.0-only
set -eu

plugins="${XDG_CONFIG_HOME:-$HOME/.config}/opencode/plugins"
mkdir -p "$plugins"
cp "$(dirname "$0")/plugin/opc-history.js" "$plugins/opc-history.js"
printf 'OPC History installed. Restart OpenCode. History: ~/.opc_history.log\n'
