#pragma once
#include <cstddef>
#include <iostream>

// A fixed-size array of ints that owns its storage (allocated with new[]).
class IntBuffer {
 public:
  IntBuffer(std::size_t n, int fill);
  ~IntBuffer();
  IntBuffer(const IntBuffer &other);
  IntBuffer &operator=(const IntBuffer &other);
  IntBuffer(IntBuffer &&other) noexcept;
  IntBuffer &operator=(IntBuffer &&other) noexcept;

  std::size_t size() const;
  int get(std::size_t i) const;
  void set(std::size_t i, int value);

 private:
  int *data_;
  std::size_t size_;
};

// Prints "[a b c]" and a newline.
inline void print(const IntBuffer &b) {
  std::cout << "[";
  for (std::size_t i = 0; i < b.size(); i++) std::cout << (i == 0 ? "" : " ") << b.get(i);
  std::cout << "]\n";
}
