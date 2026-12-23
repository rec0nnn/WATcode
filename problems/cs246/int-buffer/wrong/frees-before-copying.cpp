#include <algorithm>
#include <utility>
#include "support.h"

IntBuffer::IntBuffer(std::size_t n, int fill) : data_{new int[n]}, size_{n} {
  std::fill(data_, data_ + size_, fill);
}

IntBuffer::~IntBuffer() { delete[] data_; }

IntBuffer::IntBuffer(const IntBuffer &other) : data_{new int[other.size_]}, size_{other.size_} {
  std::copy(other.data_, other.data_ + size_, data_);
}

// Frees first, then copies: b = b reads the array it just freed.
IntBuffer &IntBuffer::operator=(const IntBuffer &other) {
  delete[] data_;
  data_ = new int[other.size_];
  size_ = other.size_;
  std::copy(other.data_, other.data_ + size_, data_);
  return *this;
}

IntBuffer::IntBuffer(IntBuffer &&other) noexcept
    : data_{std::exchange(other.data_, nullptr)}, size_{std::exchange(other.size_, 0)} {}

IntBuffer &IntBuffer::operator=(IntBuffer &&other) noexcept {
  if (this != &other) {
    delete[] data_;
    data_ = std::exchange(other.data_, nullptr);
    size_ = std::exchange(other.size_, 0);
  }
  return *this;
}

std::size_t IntBuffer::size() const { return size_; }
int IntBuffer::get(std::size_t i) const { return data_[i]; }
void IntBuffer::set(std::size_t i, int value) { data_[i] = value; }
