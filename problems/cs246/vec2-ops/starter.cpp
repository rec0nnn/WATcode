#include "support.h"

Vec2 operator+(Vec2 a, Vec2 b) { return {a.x + b.x, a.y + b.y}; }

Vec2 operator-(Vec2 a, Vec2 b) {
  // Write this.
  (void)a;
  (void)b;
  return {0, 0};
}

Vec2 operator-(Vec2 v) {
  (void)v;
  return {0, 0};
}

Vec2 operator*(Vec2 v, double k) {
  (void)k;
  return v;
}

Vec2 operator*(double k, Vec2 v) {
  (void)k;
  return v;
}
