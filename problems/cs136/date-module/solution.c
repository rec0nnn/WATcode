#include <stdbool.h>
#include <stdlib.h>
#include "support.h"

struct date {
  int year;
  int month;
  int day;
};

static bool is_leap(int year) {
  return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

// requires: 1 <= month <= 12
static int days_in_month(int year, int month) {
  static const int DAYS[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
  return month == 2 && is_leap(year) ? 29 : DAYS[month - 1];
}

struct date *date_create(int year, int month, int day) {
  if (year < 1 || year > 9999 || month < 1 || month > 12) return NULL;
  if (day < 1 || day > days_in_month(year, month)) return NULL;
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
  // Let the day run out of range, then carry one month at a time until it is a real day again.
  d->day += n;
  while (d->day < 1) {
    d->month--;
    if (d->month == 0) {
      d->month = 12;
      d->year--;
    }
    d->day += days_in_month(d->year, d->month);
  }
  while (d->day > days_in_month(d->year, d->month)) {
    d->day -= days_in_month(d->year, d->month);
    d->month++;
    if (d->month == 13) {
      d->month = 1;
      d->year++;
    }
  }
}

// Returns -1, 0 or 1 as x is less than, equal to or greater than y.
static int compare_ints(int x, int y) {
  return (x > y) - (x < y);
}

int date_compare(const struct date *a, const struct date *b) {
  if (a->year != b->year) return compare_ints(a->year, b->year);
  if (a->month != b->month) return compare_ints(a->month, b->month);
  return compare_ints(a->day, b->day);
}
