# stop the compositor thread of a renderer again and again, until the main thread (which has a timer of 1 ms) stands still too
import ctypes, sys, time, os
libc = ctypes.CDLL(None, use_errno=True); libc.ptrace.argtypes = [ctypes.c_long, ctypes.c_long, ctypes.c_void_p, ctypes.c_void_p]
pid, tid = int(sys.argv[1]), int(sys.argv[2])
sw = lambda: int([l for l in open(f'/proc/{pid}/task/{pid}/status') if l.startswith('voluntary')][0].split()[1])
libc.ptrace(0x4206, tid, None, None)
for n in range(1, 1500):
    libc.ptrace(0x4207, tid, None, None); os.waitpid(tid, 0x40000000); time.sleep(.012); a = sw(); time.sleep(.03)
    if sw() == a:
        time.sleep(.5)
        if sw() == a: print('stopped', n, flush=True); time.sleep(100); break
    libc.ptrace(7, tid, None, None); time.sleep(.003 + (n % 17) / 1000)
else: print('stopped never', flush=True)
