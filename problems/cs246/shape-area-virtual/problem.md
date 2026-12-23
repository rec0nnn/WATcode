---
title: Shapes
difficulty: easy
language: cpp
topics: [inheritance]
points: 10
order: 1
---

`support.h` declares an abstract class `Shape` with two pure virtual methods, `area()` and
`name()`, and two classes derived from it, `Circle` and `Square`. Write in your file:

- The constructors `Circle(double radius)` and `Square(double side)`.
- `area()` and `name()` for each: a circle's area is `kPi * r * r` (use the `kPi` in
  `support.h`), a square's is `side * side`. The names are `"circle"` and `"square"`.
- `total_area(shapes)`, the sum of the areas of every shape in a vector of
  `std::unique_ptr<Shape>`. An empty vector has total area 0.

```cpp
std::vector<std::unique_ptr<Shape>> shapes;
shapes.push_back(std::make_unique<Square>(3));
shapes.push_back(std::make_unique<Circle>(1));
total_area(shapes);    // => 12.1416, that is 9 + 3.14159...
```

`report(s)` (in `support.h`) prints a shape's name and area through a `const Shape &`, so it
only works if your methods override the virtual ones.
