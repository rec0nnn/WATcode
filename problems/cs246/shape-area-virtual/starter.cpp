#include <memory>
#include <string>
#include <vector>
#include "support.h"

Circle::Circle(double radius) : radius_{radius} {}
double Circle::area() const { return 0; }
std::string Circle::name() const { return "circle"; }

Square::Square(double side) : side_{side} {}
double Square::area() const { return 0; }
std::string Square::name() const { return "square"; }

double total_area(const std::vector<std::unique_ptr<Shape>> &shapes) {
  // Write this.
  (void)shapes;
  return 0;
}
