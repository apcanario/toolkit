#!/usr/bin/python3.12
# One WebKitGTK window under its own Xvfb; JSON lines on stdin -> JSON lines on stdout.
import os, sys, json, subprocess, socket, threading
import time
num = 100 + os.getpid() % 30000
x = subprocess.Popen(['Xvfb', f':{num}', '-screen', '0', '2600x2600x24', '-nolisten', 'tcp', '-noreset'], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=open(f'/tmp/xvfb-{num}.log', 'w'))
for _ in range(100):
    if os.path.exists(f'/tmp/.X11-unix/X{num}') or x.poll() is not None: break
    time.sleep(0.05)
if x.poll() is not None: sys.exit('Xvfb: ' + open(f'/tmp/xvfb-{num}.log').read())
os.unlink(f'/tmp/xvfb-{num}.log')
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
os.environ.update(DISPLAY=f':{num}', GDK_BACKEND='x11', WEBKIT_INSPECTOR_HTTP_SERVER=f'127.0.0.1:{port}', NO_AT_BRIDGE='1', GIO_USE_PROXY_RESOLVER='dummy', GIO_USE_NETWORK_MONITOR='base', GSETTINGS_BACKEND='memory', LIBGL_ALWAYS_SOFTWARE='1')
for k in ('http_proxy', 'https_proxy', 'HTTP_PROXY', 'HTTPS_PROXY', 'all_proxy', 'ALL_PROXY'): os.environ.pop(k, None)

import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, Gdk, GLib, WebKit2
ctx = WebKit2.WebContext.new_ephemeral()
ctx.set_sandbox_enabled(False)
view = WebKit2.WebView.new_with_context(ctx)
st = view.get_settings(); st.set_enable_developer_extras(True); st.set_property('hardware-acceleration-policy', WebKit2.HardwareAccelerationPolicy.NEVER)
st.set_enable_smooth_scrolling(False)
try: st.set_property('javascript-can-access-clipboard', True)
except Exception: pass
win = Gtk.Window(type=Gtk.WindowType.TOPLEVEL); win.set_decorated(False)
fix = Gtk.Fixed(); win.add(fix); fix.put(view, 0, 0)
def size(wd, h): view.set_size_request(wd, h); win.resize(max(wd, 1), max(h, 1))
size(1280, 720); win.move(0, 0); win.show_all(); win.get_window().focus(0); view.grab_focus(); view.load_uri('about:blank')
seat = lambda: Gdk.Display.get_default().get_default_seat()
keymap = Gdk.Keymap.get_for_display(Gdk.Display.get_default())
MOD = {'Shift': Gdk.ModifierType.SHIFT_MASK, 'Control': Gdk.ModifierType.CONTROL_MASK, 'Alt': Gdk.ModifierType.MOD1_MASK, 'Meta': Gdk.ModifierType.META_MASK}
BTN = {'left': (1, Gdk.ModifierType.BUTTON1_MASK), 'middle': (2, Gdk.ModifierType.BUTTON2_MASK), 'right': (3, Gdk.ModifierType.BUTTON3_MASK)}
NAMES = {'Enter': 'Return', 'Backspace': 'BackSpace', 'Delete': 'Delete', 'Tab': 'Tab', 'Escape': 'Escape', 'ArrowLeft': 'Left', 'ArrowRight': 'Right', 'ArrowUp': 'Up', 'ArrowDown': 'Down', 'PageUp': 'Page_Up', 'PageDown': 'Page_Down', 'Home': 'Home', 'End': 'End', 'Insert': 'Insert', 'Shift': 'Shift_L', 'Control': 'Control_L', 'Alt': 'Alt_L', 'Meta': 'Meta_L', 'ContextMenu': 'Menu', 'CapsLock': 'Caps_Lock', **{f'F{i}': f'F{i}' for i in range(1, 13)}}
def state(m, buttons=()):
    v = Gdk.ModifierType(0)
    for k in m: v |= MOD.get(k, 0)
    for b in buttons: v |= BTN[b][1]
    return v
def now(): return GLib.get_monotonic_time() // 1000 & 0xffffffff
def key(down, c):
    k = c['key']; val = Gdk.keyval_from_name(NAMES[k]) if k in NAMES else Gdk.unicode_to_keyval(ord(k)) if len(k) == 1 else 0
    e = Gdk.Event.new(Gdk.EventType.KEY_PRESS if down else Gdk.EventType.KEY_RELEASE)
    e.window = view.get_window(); e.send_event = False; e.time = now(); e.state = state(c['mods']); e.keyval = val
    ok, keys = keymap.get_entries_for_keyval(val)
    if ok and keys: e.hardware_keycode = keys[0].keycode; e.group = keys[0].group
    e.set_device(seat().get_keyboard()); Gtk.main_do_event(e)
clock = [0]
def mouse(kind, c):
    if kind == 'down' and c.get('n', 1) < 2: clock[0] += 5000  # two presses of one place are no double click
    e = Gdk.Event.new({'move': Gdk.EventType.MOTION_NOTIFY, 'down': Gdk.EventType.BUTTON_PRESS, 'up': Gdk.EventType.BUTTON_RELEASE, 'wheel': Gdk.EventType.SCROLL}[kind])
    e.window = view.get_window(); e.time = now() + clock[0]; e.x = c['x']; e.y = c['y']; e.x_root = c['x']; e.y_root = c['y']; e.state = state(c['mods'], c.get('buttons', []))
    if kind in ('down', 'up'): e.button = BTN[c['button']][0]
    if kind == 'wheel': e.direction = Gdk.ScrollDirection.SMOOTH; e.delta_x = c['dx'] / 40; e.delta_y = c['dy'] / 40
    e.set_device(seat().get_pointer()); Gtk.main_do_event(e)
def out(o): sys.stdout.write(json.dumps(o) + '\n'); sys.stdout.flush()
view.connect('decide-policy', lambda *a: False)
view.connect('context-menu', lambda *a: True)
view.connect('web-process-terminated', lambda *a: out({'crash': str(a[1])}))
def do(c):
    try:
        k = c['do']
        if k == 'size': size(c['w'], c['h'])
        elif k == 'key': key(c['down'], c)
        elif k in ('move', 'down', 'up', 'wheel'): mouse(k, c)
        elif k == 'text': view.run_javascript(f"document.execCommand('insertText', false, {json.dumps(c['text'])})", None, None)
        elif k == 'goto': view.load_uri(c['url'])
        elif k == 'focus': win.get_window().focus(0); view.grab_focus()
        out({'id': c['id']})
    except Exception as e: out({'id': c['id'], 'error': repr(e)})
def read():
    for l in sys.stdin: GLib.idle_add(do, json.loads(l), priority=GLib.PRIORITY_DEFAULT)
    GLib.idle_add(Gtk.main_quit)
threading.Thread(target=read, daemon=True).start()
GLib.timeout_add(50, lambda: out({'port': port}) and False)
try: Gtk.main()
finally: x.kill()
