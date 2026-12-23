#pragma once
#include <vector>

// A request for the telescope that runs from start up to, but not including, end (start < end).
struct Booking {
  int start;
  int end;
};

// The most bookings the telescope can serve, no two of them overlapping.
int most_bookings(const std::vector<Booking> &bookings);
