#pragma once
#include <cstddef>
#include <memory>
#include <string>
#include <vector>

// The objects the pool hands out. id is set once, when the widget is first made.
struct Widget {
  int id;
  std::string label;
};

class WidgetPool;

// A unique_ptr deleter that gives the widget back to its pool instead of deleting it.
struct ReturnToPool {
  WidgetPool *pool;
  void operator()(Widget *w) const;
};

using WidgetHandle = std::unique_ptr<Widget, ReturnToPool>;

class WidgetPool {
 public:
  // At most `capacity` widgets may be handed out at once.
  explicit WidgetPool(std::size_t capacity);
  ~WidgetPool();
  WidgetPool(const WidgetPool &) = delete;
  WidgetPool &operator=(const WidgetPool &) = delete;

  // A handle to an idle widget (the one returned most recently), or a new one if none is
  // idle, or an empty handle if `capacity` widgets are already handed out.
  WidgetHandle acquire();

  std::size_t live() const;     // widgets handed out and not yet returned
  std::size_t idle() const;     // widgets back in the pool, waiting to be reused
  std::size_t created() const;  // widgets ever made with new

 private:
  friend struct ReturnToPool;
  void give_back(Widget *w);  // called by ReturnToPool

  std::size_t capacity_;
  std::size_t live_ = 0;
  std::size_t created_ = 0;
  std::vector<Widget *> idle_;  // widgets the pool owns while nobody is using them
};
