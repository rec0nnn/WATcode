#include <stdlib.h>
#include "support.h"

void builder_add(struct builder *b, const char *s) {
  // Make room for s and a terminator, then copy s in after the text.
  (void)b;
  (void)s;
}

void builder_add_int(struct builder *b, int n) {
  (void)b;
  (void)n;
}

char *builder_finish(struct builder *b) {
  // Hand over the text and leave b empty.
  (void)b;
  return calloc(1, 1);
}
