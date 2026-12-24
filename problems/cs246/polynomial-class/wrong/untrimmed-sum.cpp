#include <algorithm>
#include <cstdlib>
#include <string>
#include <utility>
#include <vector>
#include "support.h"

// Every other member builds its result through this constructor, so the invariant holds in
// one place.
Polynomial::Polynomial(std::vector<int> coeffs) : c_{std::move(coeffs)} {
  while (!c_.empty() && c_.back() == 0) c_.pop_back();
}

int Polynomial::degree() const { return static_cast<int>(c_.size()) - 1; }

int Polynomial::coefficient(int i) const {
  return i >= 0 && i < static_cast<int>(c_.size()) ? c_[i] : 0;
}

// Horner's rule: one multiplication and one addition per coefficient.
long long Polynomial::evaluate(int x) const {
  long long value = 0;
  for (auto it = c_.rbegin(); it != c_.rend(); ++it) value = value * x + *it;
  return value;
}

// Fills the result's c_ directly, skipping the constructor, so cancelled terms leave zeros at
// the end.
Polynomial Polynomial::plus(const Polynomial &other) const {
  Polynomial sum;
  sum.c_.assign(std::max(c_.size(), other.c_.size()), 0);
  for (std::size_t i = 0; i < c_.size(); i++) sum.c_[i] += c_[i];
  for (std::size_t i = 0; i < other.c_.size(); i++) sum.c_[i] += other.c_[i];
  return sum;
}

Polynomial Polynomial::times(const Polynomial &other) const {
  if (c_.empty() || other.c_.empty()) return Polynomial{};
  std::vector<int> product(c_.size() + other.c_.size() - 1, 0);
  for (std::size_t i = 0; i < c_.size(); i++)
    for (std::size_t j = 0; j < other.c_.size(); j++) product[i + j] += c_[i] * other.c_[j];
  return Polynomial{std::move(product)};
}

Polynomial Polynomial::derivative() const {
  std::vector<int> d;
  for (std::size_t i = 1; i < c_.size(); i++) d.push_back(c_[i] * static_cast<int>(i));
  return Polynomial{std::move(d)};
}

std::string Polynomial::str() const {
  if (c_.empty()) return "0";
  std::string out;
  for (int k = degree(); k >= 0; k--) {
    const int c = c_[k];
    if (c == 0) continue;
    if (out.empty()) {
      if (c < 0) out += "-";
    } else {
      out += c < 0 ? " - " : " + ";
    }
    const int size = std::abs(c);
    if (size != 1 || k == 0) out += std::to_string(size);
    if (k >= 1) out += "x";
    if (k >= 2) out += "^" + std::to_string(k);
  }
  return out;
}
