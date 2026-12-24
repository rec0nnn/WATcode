#pragma once
#include <stdio.h>

// A day of the calendar. Its fields are private to the module: you define struct date in your
// file, and everyone else uses these functions.
struct date;

// A new date, or NULL if there is no such day. Valid years are 1 to 9999.
// The caller must free it with date_destroy.
struct date *date_create(int year, int month, int day);

// Frees d.
void date_destroy(struct date *d);

// The parts of d: the month is 1 to 12, and the day 1 to 31.
int date_year(const struct date *d);
int date_month(const struct date *d);
int date_day(const struct date *d);

// Moves d by n days: later if n is positive, earlier if it is negative.
// requires: -1000000 <= n <= 1000000, and the result is in the years 1 to 9999
void date_add_days(struct date *d, int n);

// Returns -1 if a is before b, 0 if they are the same day, and 1 if a is after b.
int date_compare(const struct date *a, const struct date *b);

// Prints d as year-month-day, such as 2024-01-02, and a newline.
static inline void print_date(const struct date *d) {
  printf("%04d-%02d-%02d\n", date_year(d), date_month(d), date_day(d));
}
