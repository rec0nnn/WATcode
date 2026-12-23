#include "support.h"

Vec2 operator+(Vec2 a, Vec2 b) { return {a.x + b.x, a.y + b.y}; }

Vec2 operator-(Vec2 a, Vec2 b) { return {a.x - b.x, a.y - b.y}; }

Vec2 operator-(Vec2 v) { return {-v.x, -v.y}; }

Vec2 operator*(Vec2 v, double k) { return {v.x * k, v.y * k}; }

// Scaling commutes, so the other order reuses the first.
Vec2 operator*(double k, Vec2 v) { return v * k; }
