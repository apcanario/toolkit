#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdlib.h>
typedef void (*CB)(void*, void*, const char*, void*, void*);
struct w { CB cb; void *d; };
static void mine(void *s, void *m, const char *p, void *c, void *d) { void (*f)(void*, unsigned long) = dlsym(RTLD_DEFAULT, "soup_websocket_connection_set_max_incoming_payload_size"); if (f) f(c, 0); struct w *x = d; x->cb(s, m, p, c, x->d); }
void soup_server_add_websocket_handler(void *s, const char *p, const char *o, char **pr, CB cb, void *d, void *n) { static void (*real)(void*, const char*, const char*, char**, CB, void*, void*); if (!real) { void *h = dlopen("libsoup-3.0.so.0", RTLD_LAZY); real = dlsym(h, "soup_server_add_websocket_handler"); } struct w *x = malloc(sizeof *x); x->cb = cb; x->d = d; real(s, p, o, pr, mine, x, 0); }
