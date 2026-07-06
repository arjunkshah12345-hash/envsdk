-- envsdk demo shortcuts
-- Press Cmd+Option+Q/W/E/R/T/Y to paste a command into your terminal
-- 
-- SETUP:
-- 1. Open Script Editor (Applications → Utilities → Script Editor)
-- 2. New Document → Paste this script
-- 3. For EACH command below, do:
--    - Select the handler block (on q() ... end q)
--    - File → Export → Format: Application, Save as "envsdk-q"
--    - Then in System Settings → Keyboard → Keyboard Shortcuts → App Shortcuts
--    - Click +, Application: Terminal.app, Menu Title: (the app name), Keyboard Shortcut: ⌘⌥Q
--
-- OR use "Run" button in Script Editor to test each one.

-- Q: npx envsdk validate
on q()
	tell application "System Events"
		keystroke "npx envsdk validate"
	end tell
end q

-- W: npx envsdk diff testing  
on w()
	tell application "System Events"
		keystroke "npx envsdk diff testing"
	end tell
end w

-- E: npx envsdk push testing --dry-run
on e()
	tell application "System Events"
		keystroke "npx envsdk push testing --dry-run"
	end tell
end e

-- R: npx envsdk push testing
on r()
	tell application "System Events"
		keystroke "npx envsdk push testing"
	end tell
end r

-- T: npx envsdk pull testing
on t()
	tell application "System Events"
		keystroke "npx envsdk pull testing"
	end tell
end t

-- Y: npx envsdk validate --env .env.invalid
on y()
	tell application "System Events"
		keystroke "npx envsdk validate --env .env.invalid"
	end tell
end y
