#pragma once
#include <string>
#include <vector>

// A polynomial with integer coefficients. c_[i] is the coefficient of x^i, and the last
// element of c_ is never 0: the zero polynomial has no coefficients at all.
class Polynomial {
 public:
  Polynomial() = default;  // the zero polynomial
  // coeffs[i] is the coefficient of x^i. Trailing zeros are dropped.
  explicit Polynomial(std::vector<int> coeffs);

  int degree() const;              // -1 for the zero polynomial
  int coefficient(int i) const;    // 0 for any i above the degree
  long long evaluate(int x) const;
  Polynomial plus(const Polynomial &other) const;
  Polynomial times(const Polynomial &other) const;
  Polynomial derivative() const;
  std::string str() const;

 private:
  std::vector<int> c_;
};
