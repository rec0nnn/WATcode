#include <cstddef>
#include <memory>
#include <vector>
#include "support.h"

// unique_ptr never calls its deleter on nullptr, so w is always a real widget here.
void ReturnToPool::operator()(Widget *w) const { pool->give_back(w); }

WidgetPool::WidgetPool(std::size_t capacity) : capacity_{capacity} {}

// Lets the vector go, but a vector of raw pointers doesn't delete what they point to.
WidgetPool::~WidgetPool() {}

WidgetHandle WidgetPool::acquire() {
  if (live_ == capacity_) return WidgetHandle{nullptr, ReturnToPool{this}};
  Widget *w;
  if (!idle_.empty()) {
    w = idle_.back();  // the most recently returned
    idle_.pop_back();
  } else {
    created_++;
    w = new Widget{static_cast<int>(created_), ""};
  }
  live_++;
  return WidgetHandle{w, ReturnToPool{this}};
}

void WidgetPool::give_back(Widget *w) {
  w->label.clear();
  idle_.push_back(w);
  live_--;
}

std::size_t WidgetPool::live() const { return live_; }
std::size_t WidgetPool::idle() const { return idle_.size(); }
std::size_t WidgetPool::created() const { return created_; }
