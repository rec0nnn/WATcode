#pragma once

// A counter. Its fields are private to the module: you define struct counter in your file,
// and everyone else uses these functions.
struct counter;

// A new counter holding start. The caller must free it with counter_destroy.
struct counter *counter_create(int start);

// Adds 1 to c.
void counter_increment(struct counter *c);

// The value c holds.
int counter_read(const struct counter *c);

// Frees c.
void counter_destroy(struct counter *c);
