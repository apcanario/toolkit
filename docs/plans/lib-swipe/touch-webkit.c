// A window of WebKitGTK that takes touches from stdin, for touch-webkit.mjs: "D id x y" down, "M id x y" move, "U id x y" up, "W ms" wait, "L url" load, "J script" run and print the result.
#include <webkit2/webkit2.h>
#include <stdio.h>
#include <string.h>
static GtkWidget *win; static WebKitWebView *web; static int busy; static GMainLoop *loop;
static void got(GObject *o, GAsyncResult *r, gpointer d) { GError *e = NULL; JSCValue *v = webkit_web_view_call_async_javascript_function_finish(web, r, &e); if (e) printf("ERR %s\n", e->message); else { char *s = jsc_value_to_string(v); printf("%s\n", s); g_free(s); } fflush(stdout); busy = 0; }
static gboolean tick(gpointer p) { *(int *)p = 0; return G_SOURCE_REMOVE; }
static void spin(int ms) { int on = 1; g_timeout_add(ms, tick, &on); while (on) g_main_context_iteration(NULL, TRUE); }
static void touch(GdkEventType type, int id, double x, double y) {
  GdkEvent *e = gdk_event_new(type); GdkWindow *w = gtk_widget_get_window(GTK_WIDGET(web)); int ox, oy; gdk_window_get_origin(w, &ox, &oy);
  GdkDevice *dev = gdk_seat_get_pointer(gdk_display_get_default_seat(gdk_display_get_default()));
  e->touch.window = g_object_ref(w); e->touch.time = (guint32)(g_get_monotonic_time() / 1000); e->touch.x = x; e->touch.y = y; e->touch.x_root = ox + x; e->touch.y_root = oy + y;
  e->touch.sequence = (GdkEventSequence *)(gintptr)(0x1000 + id * 16); e->touch.emulating_pointer = FALSE; e->touch.state = type == GDK_TOUCH_BEGIN ? 0 : GDK_BUTTON1_MASK; gdk_event_set_device(e, dev);
  gtk_main_do_event(e); e->touch.sequence = NULL; gdk_event_free(e);
}
static void loaded(WebKitWebView *v, WebKitLoadEvent ev, gpointer d) { if (ev == WEBKIT_LOAD_FINISHED) busy = 0; }
int main(int c, char **v) {
  gtk_init(&c, &v); win = gtk_window_new(GTK_WINDOW_TOPLEVEL); gtk_window_set_default_size(GTK_WINDOW(win), 390, 700); web = WEBKIT_WEB_VIEW(webkit_web_view_new());
  g_signal_connect(web, "load-changed", G_CALLBACK(loaded), NULL); gtk_container_add(GTK_CONTAINER(win), GTK_WIDGET(web)); gtk_widget_show_all(win); spin(300);
  static char line[200000];
  while (fgets(line, sizeof line, stdin)) { int id, ms; double x, y; line[strcspn(line, "\n")] = 0;
    if (sscanf(line, "D %d %lf %lf", &id, &x, &y) == 3) touch(GDK_TOUCH_BEGIN, id, x, y); else if (sscanf(line, "M %d %lf %lf", &id, &x, &y) == 3) touch(GDK_TOUCH_UPDATE, id, x, y); else if (sscanf(line, "U %d %lf %lf", &id, &x, &y) == 3) touch(GDK_TOUCH_END, id, x, y);
    else if (sscanf(line, "W %d", &ms) == 1) spin(ms);
    else if (line[0] == 'L') { busy = 1; webkit_web_view_load_uri(web, line + 2); while (busy) g_main_context_iteration(NULL, TRUE); spin(300); }
    else if (line[0] == 'J') { busy = 1; webkit_web_view_call_async_javascript_function(web, line + 2, -1, NULL, NULL, NULL, NULL, got, NULL); while (busy) g_main_context_iteration(NULL, TRUE); } }
  return 0;
}
