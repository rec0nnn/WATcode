#include "support.h"

IntBuffer::IntBuffer(std::size_t n, int fill) : data_{new int[n]}, size_{n} {
  for (std::size_t i = 0; i < n; i++) data_[i] = fill;
}

// These compile, but they are wrong: they share or forget memory instead of owning it.
IntBuffer::~IntBuffer() {}
IntBuffer::IntBuffer(const IntBuffer &other) : data_{other.data_}, size_{other.size_} {}
IntBuffer &IntBuffer::operator=(const IntBuffer &other) {
  data_ = other.data_;
  size_ = other.size_;
  return *this;
}
IntBuffer::IntBuffer(IntBuffer &&other) noexcept : data_{other.data_}, size_{other.size_} {}
IntBuffer &IntBuffer::operator=(IntBuffer &&other) noexcept {
  data_ = other.data_;
  size_ = other.size_;
  return *this;
}

std::size_t IntBuffer::size() const { return size_; }
int IntBuffer::get(std::size_t i) const { return data_[i]; }
void IntBuffer::set(std::size_t i, int value) { data_[i] = value; }
