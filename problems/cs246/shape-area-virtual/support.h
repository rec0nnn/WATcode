#pragma once
#include <iostream>
#include <memory>
#include <string>
#include <vector>

constexpr double kPi = 3.14159265358979;

// Something flat with an area.
class Shape {
 public:
  virtual ~Shape() = default;
  virtual double area() const = 0;
  virtual std::string name() const = 0;
};

class Circle : public Shape {
 public:
  explicit Circle(double radius);
  double area() const override;
  std::string name() const override;  // "circle"

 private:
  double radius_;
};

class Square : public Shape {
 public:
  explicit Square(double side);
  double area() const override;
  std::string name() const override;  // "square"

 private:
  double side_;
};

// The sum of the areas of all the shapes.
double total_area(const std::vector<std::unique_ptr<Shape>> &shapes);

// Prints "name area" and a newline, through the base class.
inline void report(const Shape &s) { std::cout << s.name() << " " << s.area() << "\n"; }
