#include "support.h"

Vec2 operator+(Vec2 a, Vec2 b) { return {a.x + b.x, a.y + b.y}; }

// Subtracts a from b instead of b from a.
Vec2 operator-(Vec2 a, Vec2 b) { return {b.x - a.x, b.y - a.y}; }

Vec2 operator-(Vec2 v) { return {-v.x, -v.y}; }

Vec2 operator*(Vec2 v, double k) { return {v.x * k, v.y * k}; }

Vec2 operator*(double k, Vec2 v) { return v * k; }
