#include <memory>
#include <string>
#include <vector>
#include "support.h"

Circle::Circle(double radius) : radius_{radius} {}
double Circle::area() const { return kPi * radius_ * radius_; }
std::string Circle::name() const { return "circle"; }

Square::Square(double side) : side_{side} {}
double Square::area() const { return side_ * side_; }
std::string Square::name() const { return "square"; }

double total_area(const std::vector<std::unique_ptr<Shape>> &shapes) {
  double total = 0;
  for (const auto &s : shapes) total += s->area();  // the virtual call picks the right area
  return total;
}
