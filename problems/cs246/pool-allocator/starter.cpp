#include <cstddef>
#include <memory>
#include <vector>
#include "support.h"

void ReturnToPool::operator()(Widget *w) const { pool->give_back(w); }

WidgetPool::WidgetPool(std::size_t capacity) : capacity_{capacity} {}

WidgetPool::~WidgetPool() {
  for (Widget *w : idle_) delete w;
}

// Always makes a new widget: no reuse and no capacity limit yet.
WidgetHandle WidgetPool::acquire() {
  created_++;
  live_++;
  return WidgetHandle{new Widget{static_cast<int>(created_), ""}, ReturnToPool{this}};
}

void WidgetPool::give_back(Widget *w) {
  idle_.push_back(w);
  live_--;
}

std::size_t WidgetPool::live() const { return live_; }
std::size_t WidgetPool::idle() const { return 0; }
std::size_t WidgetPool::created() const { return created_; }
