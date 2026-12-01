# OPC History

A tiny [OpenCode](https://opencode.ai) plugin that appends tool calls to a plain-text history file:

```text
~/.opc_history.log
```

## Install

On **macOS** or **Linux**, including **Fedora Silverblue**, clone or download this repository, open a terminal in its directory, and run:

```sh
sh install.sh
```

Quit and restart OpenCode. The plugin applies across projects and creates the log when it loads.

The installer copies one file to `~/.config/opencode/plugins/opc-history.js` (or `$XDG_CONFIG_HOME/opencode/plugins/opc-history.js` if set).

No sudo, system packages, or separate Node.js installation are needed to use the plugin. OpenCode runs it. On Silverblue, run the installer as the same user and in the same environment as OpenCode, including inside Toolbox if that is where OpenCode runs.

## Update

Pull or download the latest version, run `sh install.sh` again, and restart OpenCode.

## Read

```sh
less ~/.opc_history.log
```

Or follow new entries:

```sh
tail -f ~/.opc_history.log
```

Example:

```text
2026-11-29 18:10:01 k3Fq9z [bash] /project | git status
2026-11-29 18:10:03 k3Fq9z [read] /project | /project/package.json
2026-11-29 18:10:07 k3Fq9z [edit] /project | /project/src/index.ts
```

One line per tool request, with your machine's local timestamp (`YYYY-MM-DD HH:MM:SS`), short session ID (last 6 characters, to tell concurrent agents apart), tool name, project, and full command or file path. The time follows daylight-saving changes automatically. Other tools show their arguments. Multiline commands use literal `\n` and `\r` so each entry stays on one line.

They record requests, not command output or individual child processes. The log is private to your user and may contain secrets included in commands.

## Limit history size

By default the log grows indefinitely. To keep only the newest N entries, set `OPC_HISTORY_SIZE` in the environment OpenCode starts from, for example in `~/.zshrc` or `~/.bashrc`:

```sh
export OPC_HISTORY_SIZE=1000
```

Older entries are dropped when OpenCode starts. Open a new terminal before launching OpenCode.

## Limit tool types

By default every tool is logged. To keep only some, list them in `OPC_HISTORY_TOOLS` (comma-separated, case-insensitive), the same way as the size limit:

```sh
export OPC_HISTORY_TOOLS=bash,edit,write
```

Other tools (`read`, `grep`, and so on) are then not recorded. The names are the ones shown in brackets in the log.

## Uninstall

```sh
rm "${XDG_CONFIG_HOME:-$HOME/.config}/opencode/plugins/opc-history.js"
```

Restart OpenCode. Your history file stays in place.

## Development

Node.js 18 or later is needed only for development. There are no dependencies to install.

```sh
npm test
```

The plugin uses OpenCode's `tool.execute.before` hook. Checked against OpenCode 1.19.6.

## License

Copyright (C) 2026 OPC History contributors.

Licensed under the [GNU General Public License, version 3](LICENSE) (`GPL-3.0-only`). Distributed without warranty.
