#pragma once
#include <iostream>

// A vector in the plane.
struct Vec2 {
  double x;
  double y;
};

Vec2 operator+(Vec2 a, Vec2 b);
Vec2 operator-(Vec2 a, Vec2 b);
Vec2 operator-(Vec2 v);
Vec2 operator*(Vec2 v, double k);
Vec2 operator*(double k, Vec2 v);

// Prints "(x, y)" and a newline.
inline void print(Vec2 v) { std::cout << "(" << v.x << ", " << v.y << ")\n"; }
