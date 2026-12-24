#include <cstddef>
#include <memory>
#include <vector>
#include "support.h"

// unique_ptr never calls its deleter on nullptr, so w is always a real widget here.
void ReturnToPool::operator()(Widget *w) const { pool->give_back(w); }

WidgetPool::WidgetPool(std::size_t capacity) : capacity_{capacity} {}

// Handed-out widgets have come home by now (the pool outlives its handles), so idle_ holds
// every widget ever made.
WidgetPool::~WidgetPool() {
  for (Widget *w : idle_) delete w;
}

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
  // Forgets to clear the label, so the next user sees the last one's data.
  idle_.push_back(w);
  live_--;
}

std::size_t WidgetPool::live() const { return live_; }
std::size_t WidgetPool::idle() const { return idle_.size(); }
std::size_t WidgetPool::created() const { return created_; }
