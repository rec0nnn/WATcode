#pragma once

// Returns the area of the largest rectangle that fits under the columns height[0..len-1], each 1
// wide. Returns 0 if len is 0.
// requires: 0 <= len <= 200000; heights are from 0 to 1000000000; height may be NULL only when
//           len is 0
long long largest_poster(const int height[], int len);
