#include <cmath>
#include "support.h"

// The right formula, worked out in double: a double has 53 bits of precision, so large
// answers come back rounded.
long long count_steps(long long n) {
  const double x = static_cast<double>(n);
  return static_cast<long long>((std::pow(x, 3) - x) / 6);
}
