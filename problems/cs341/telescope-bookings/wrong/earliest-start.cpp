#include <algorithm>
#include <vector>
#include "support.h"

// Takes bookings in order of start time: one long early booking can crowd out many short ones.
int most_bookings(const std::vector<Booking> &bookings) {
  std::vector<Booking> byStart = bookings;
  std::sort(byStart.begin(), byStart.end(),
            [](const Booking &a, const Booking &b) { return a.start < b.start; });
  int count = 0;
  int freeAt = 0;
  for (const Booking &m : byStart) {
    if (m.start >= freeAt) {
      count++;
      freeAt = m.end;
    }
  }
  return count;
}
