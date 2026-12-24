#include <algorithm>
#include <vector>
#include "support.h"

// Treats a booking that starts the moment the last one ends as overlapping it.
int most_bookings(const std::vector<Booking> &bookings) {
  std::vector<Booking> byEnd = bookings;
  std::sort(byEnd.begin(), byEnd.end(),
            [](const Booking &a, const Booking &b) { return a.end < b.end; });
  int count = 0;
  int freeAt = -1;
  for (const Booking &m : byEnd) {
    if (m.start > freeAt) {
      count++;
      freeAt = m.end;
    }
  }
  return count;
}
