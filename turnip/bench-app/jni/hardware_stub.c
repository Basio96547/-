/* Turnip needs libhardware.so, which apps cannot load from the system. Only gralloc
 * lookup uses it, and this headless test never presents to the screen, so report
 * "module not found". */
int hw_get_module(const char *id, const void **module) {
   (void)id;
   *module = 0;
   return -2; /* -ENOENT */
}
