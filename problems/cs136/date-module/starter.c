#include <stdlib.h>
#include "support.h"

struct date {
  int year;
  int month;
  int day;
};

struct date *date_create(int year, int month, int day) {
  // Return NULL if there is no such day.
  struct date *d = malloc(sizeof *d);
  if (d == NULL) abort();
  d->year = year;
  d->month = month;
  d->day = day;
  return d;
}

void date_destroy(struct date *d) {
  free(d);
}

int date_year(const struct date *d) {
  return d->year;
}

int date_month(const struct date *d) {
  return d->month;
}

int date_day(const struct date *d) {
  return d->day;
}

void date_add_days(struct date *d, int n) {
  // The day may run past either end of the month.
  d->day += n;
}

int date_compare(const struct date *a, const struct date *b) {
  (void)a;
  (void)b;
  return 0;
}
