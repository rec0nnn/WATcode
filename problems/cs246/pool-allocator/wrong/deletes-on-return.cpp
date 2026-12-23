#include <cstddef>
#include <memory>
#include <vector>
#include "support.h"

// Deletes the widget like the default deleter would, so nothing is ever reused.
void ReturnToPool::operator()(Widget *w) const {
  pool->live_--;
  delete w;
}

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
  w->label.clear();
  idle_.push_back(w);
  live_--;
}

std::size_t WidgetPool::live() const { return live_; }
std::size_t WidgetPool::idle() const { return idle_.size(); }
std::size_t WidgetPool::created() const { return created_; }
