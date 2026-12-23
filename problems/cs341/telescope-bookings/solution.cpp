#include <algorithm>
#include <vector>
#include "support.h"

int most_bookings(const std::vector<Booking> &bookings) {
  std::vector<Booking> byEnd = bookings;
  std::sort(byEnd.begin(), byEnd.end(),
            [](const Booking &a, const Booking &b) { return a.end < b.end; });
  int count = 0;
  int freeAt = 0;  // the room is free from this time on
  for (const Booking &m : byEnd) {
    if (m.start >= freeAt) {
      count++;
      freeAt = m.end;
    }
  }
  return count;
}
