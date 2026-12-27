# A-TRAIN desktop interface

## Run on Windows 11

1. Start the existing C++ assistant as usual. It listens at `http://localhost:8080/chat`.
2. From the repository root, run `py -m http.server 5500 --bind 127.0.0.1 --directory web`. Alternatively serve the folder with VS Code Live Server on the same host and port.
3. Open [A-TRAIN](http://127.0.0.1:5500/) in Chrome. If Live Server serves the whole project, use [the web directory](http://127.0.0.1:5500/web/).

Crow allows the exact origin `http://127.0.0.1:5500`. Using localhost in the browser address bar changes the origin. Opening index.html directly also prevents module loading. The UI needs no build or external assets. Your configured model provider may still require internet access.

For a Chrome desktop shortcut, use this Windows shortcut target if Chrome is installed in its standard system directory.

~~~text
"C:\Program Files\Google\Chrome\Application\chrome.exe" --app="http://127.0.0.1:5500/"
~~~

The shortcut opens the window. Both servers must already be running. Use the /web/ URL above if serving from the project root.

## Controls

| Key | Action |
| --- | --- |
| Enter / Shift+Enter | Send / insert line break |
| / | Focus the command field from elsewhere |
| Alt+M | Switch workspace |
| Alt+P | Toggle both desktop panels |
| Escape | Close settings or dismiss a narrow-screen panel |

Mode changes preserve drafts, history and pending requests. Only display preferences persist across reloads. Activity times use 24-hour local time. Chat and activity live in this tab. The last 300 events are shown. The duration is for the frontend session.

## Integration

- `api.js` issues only the existing JSON POST with `{message}` and reads `{answer}`. No polling, background commands, synthetic command results or automatic retries. If the two-minute timeout expires, first check whether the requested action ran.
- `app.js` owns the request lifecycle, mode, panels and public bridge. Connection status is based on the most recent request. A received answer proves transport success, not tool execution. An unavailable server produces an error followed by the offline state. A new message can reconnect.
- `instrument.js` owns the two Canvas layers, motion and state labels. Reduced motion follows the OS or the Settings override. Animation stops while the document is hidden.
- `views.js` renders plain text, fenced code, telemetry and events. `preferences.js` owns settings and clocks. The stylesheet and SVG mark are local.

When C++ exposes additional data, translate it to these calls in a separate JS adapter. A browser cannot directly call a C++ method. Keep the existing chat exchange unchanged. Connect only events you have actually implemented. These are usage examples, not built-in samples.

~~~js
const ui = window.ATrain;

// Pass a complete snapshot. Missing readings revert to unavailable.
function onSystemSnapshot(s) {
  ui.updateSystemStats({
    cpu: s.cpuPercent, gpu: s.gpuPercent, ram: s.memoryPercent,
    net: s.megabitsPerSecond, netCapacity: s.linkMegabitsPerSecond,
    apps: s.applicationNames, modules: s.activeModuleNames
  });
}

function onTaskStarted(name) {
  ui.setAssistantState('executing');
  ui.updateTaskProgress(0);
  ui.addActivityLog({message: name + ' started'});
}
function onTaskProgress(completed, total) {
  if (total > 0) ui.updateTaskProgress(completed / total);
}
function onTaskFinished(name, ok) {
  ui.addActivityLog({
    message: name + (ok ? ' completed' : ' failed'),
    type: ok ? 'success' : 'error'
  });
  ui.setAssistantState(ok ? 'idle' : 'error');
}
~~~

All methods are on `window.ATrain`.

| Method | Values |
| --- | --- |
| setAssistantState | idle, listening, thinking, speaking, executing, error, offline |
| setAudioAmplitude | Normalized 0–1 envelope while listening or speaking. Reset to zero on silence. |
| updateTaskProgress | Fraction 0–1 while executing |
| updateSystemStats | Snapshot as above. CPU/GPU/memory use 0–100. Network capacity is optional. |
| addActivityLog | Object with message, optional type (info, success or error) and optional time (Date or ISO string) |
| setConnectionStatus | unknown, pending, online, offline, error. Changes the connection indicator independently of the animation. |

Coordinate future task and speech transitions with the existing request lifecycle in app.js, which currently returns to idle on a valid answer. No microphone capture, device monitoring or task stream is enabled by the UI.
