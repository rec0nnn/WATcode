#include <cstddef>
#include <memory>
#include <vector>
#include "support.h"

// For now a handle just deletes its widget, so nothing is ever reused.
void ReturnToPool::operator()(Widget *w) const { delete w; }

WidgetPool::WidgetPool(std::size_t capacity) : capacity_{capacity} {}

WidgetPool::~WidgetPool() {}

WidgetHandle WidgetPool::acquire() {
  return WidgetHandle{new Widget{1, ""}, ReturnToPool{this}};  // Write this.
}

void WidgetPool::give_back(Widget *w) {}

std::size_t WidgetPool::live() const { return 0; }
std::size_t WidgetPool::idle() const { return 0; }
std::size_t WidgetPool::created() const { return 0; }
