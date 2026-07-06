# envsdk demo — keyboard shortcuts

6 macOS **Quick Actions** that type commands into your terminal.  
Double-click to install, then assign keyboard shortcuts in System Settings.

## Install (one-time)

### 1. Install the Quick Actions

Open each `.workflow` file in `workflows/` by double-clicking it.  
Automator opens → click **Install** (⌘S also works).

| File | What it types |
|------|---------------|
| `envsdk-validate.workflow` | `npx envsdk validate` |
| `envsdk-diff.workflow` | `npx envsdk diff testing` |
| `envsdk-push-dry.workflow` | `npx envsdk push testing --dry-run` |
| `envsdk-push.workflow` | `npx envsdk push testing` |
| `envsdk-pull.workflow` | `npx envsdk pull testing` |
| `envsdk-validate-invalid.workflow` | `npx envsdk validate --env .env.invalid` |

### 2. Assign keyboard shortcuts

1. **System Settings** → **Keyboard** → **Keyboard Shortcuts...** → **Services**
2. Scroll down to **Text** section
3. Find each `envsdk` service and assign a shortcut:

| Service name | Shortcut |
|-------------|----------|
| `envsdk validate` | ⌘⌥Q |
| `envsdk diff` | ⌘⌥W |
| `envsdk push-dry` | ⌘⌥E |
| `envsdk push` | ⌘⌥R |
| `envsdk pull` | ⌘⌥T |
| `envsdk validate-invalid` | ⌘⌥Y |

*(If the services don't appear, run `killall SystemUIServer` in Terminal or log out/in.)*

## Record (60 seconds)

1. Open Terminal → `cd path/to/demo-project`
2. Start screen recording (QuickTime Player)
3. Tap **Q W E R T Y** — each key types a command
4. Press **Enter** after each to run it
5. Stop recording

## Tips

- **Dark terminal theme**, big font (18-20px), full-screen
- **Type slowly** — pause 2s after each command so output is readable
- **No API keys needed** — `testing` adapter is in-memory
- The Y key shows the error case (3 validation errors)
