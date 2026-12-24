#pragma once
#include <string>

// The larger of a and b, using only <. On a tie, a.
template <typename T>
const T &larger(const T &a, const T &b);

// A type with < and nothing else: scores compare by points only.
struct Score {
  int points;
  std::string who;
};
inline bool operator<(const Score &a, const Score &b) { return a.points < b.points; }
