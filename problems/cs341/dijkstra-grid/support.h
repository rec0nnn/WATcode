#pragma once
#include <vector>

// cost[r][c] is the toll for the cell in row r, column c. All rows have the same length.
// Returns the cheapest total toll of a path from the top-left cell to the bottom-right cell,
// moving up, down, left or right, counting every cell on the path, both ends included.
long long cheapest_route(const std::vector<std::vector<int>> &cost);
