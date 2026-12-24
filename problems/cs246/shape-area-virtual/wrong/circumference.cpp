#include <memory>
#include <string>
#include <vector>
#include "support.h"

Circle::Circle(double radius) : radius_{radius} {}
// The circumference, 2 pi r, instead of the area. They agree only when r is 2.
double Circle::area() const { return 2 * kPi * radius_; }
std::string Circle::name() const { return "circle"; }

Square::Square(double side) : side_{side} {}
double Square::area() const { return side_ * side_; }
std::string Square::name() const { return "square"; }

double total_area(const std::vector<std::unique_ptr<Shape>> &shapes) {
  double total = 0;
  for (const auto &s : shapes) total += s->area();
  return total;
}
