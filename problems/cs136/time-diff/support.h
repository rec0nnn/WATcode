#pragma once

// A time of day on a 24-hour clock.
struct time {
  int hour;    // 0 to 23
  int minute;  // 0 to 59
  int second;  // 0 to 59
};

// Returns how many seconds apart a and b are (never negative).
int seconds_between(struct time a, struct time b);
