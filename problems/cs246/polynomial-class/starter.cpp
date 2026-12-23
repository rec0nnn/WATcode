#include <string>
#include <utility>
#include <vector>
#include "support.h"

// Keeps trailing zeros for now: the invariant isn't enforced yet.
Polynomial::Polynomial(std::vector<int> coeffs) : c_{std::move(coeffs)} {}

int Polynomial::degree() const { return static_cast<int>(c_.size()) - 1; }

int Polynomial::coefficient(int i) const {
  return i >= 0 && i < static_cast<int>(c_.size()) ? c_[i] : 0;
}

long long Polynomial::evaluate(int x) const {
  (void)x;
  return 0;
}

Polynomial Polynomial::plus(const Polynomial &other) const {
  (void)other;
  return *this;
}

Polynomial Polynomial::times(const Polynomial &other) const {
  (void)other;
  return *this;
}

Polynomial Polynomial::derivative() const { return Polynomial{}; }

std::string Polynomial::str() const { return "0"; }
