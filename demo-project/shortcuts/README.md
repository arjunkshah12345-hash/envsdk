# envsdk demo shortcuts

Two ways to instantly type envsdk commands in Terminal.

## Approach 1: Shell aliases (guaranteed)

Already set up in `~/.zshrc`. Type any of these in Terminal and press Enter:

| Type | Runs |
|------|------|
| `,,q` | `npx envsdk validate` |
| `,,w` | `npx envsdk diff testing` |
| `,,e` | `npx envsdk push testing --dry-run` |
| `,,r` | `npx envsdk push testing` |
| `,,t` | `npx envsdk pull testing` |
| `,,y` | `npx envsdk validate --env .env.invalid` |

Works immediately — no restart needed.

## Approach 2: macOS Text Replacements (system-wide)

Also set up in System Settings. Type `,,q` anywhere (including Terminal) and it auto-expands to the full command.

If it doesn't work immediately, restart Terminal or open **System Settings → Keyboard → Text Replacements** — you'll see all 6 entries listed there.

## How to record

1. Open Terminal → `cd ~/path/to/demo-project`
2. Start screen recording (QuickTime Player)
3. Type `,,q` → command expands/enter → green checkmark ✓
4. Type `,,y` → shows 3 validation errors ✗
5. Stop recording

All commands use the `testing` adapter — no API keys needed.
