#pragma once
#include <cstddef>

// A singly linked list of ints. Its nodes are private: callers reach the values only through
// an Iterator.
class NumberList {
  struct Node {
    int value;
    Node *next;
  };

 public:
  class Iterator {
   public:
    int &operator*() const;                        // the value at this position
    Iterator &operator++();                        // move to the next node; returns *this
    bool operator==(const Iterator &other) const;  // the same position? (!= comes free)

   private:
    explicit Iterator(Node *node);
    Node *node_;
    friend class NumberList;
  };

  Iterator begin();  // the first value
  Iterator end();    // one past the last value

  NumberList() = default;
  NumberList(const NumberList &) = delete;
  NumberList &operator=(const NumberList &) = delete;
  ~NumberList() {
    while (head_ != nullptr) {
      Node *next = head_->next;
      delete head_;
      head_ = next;
    }
  }

  // Adds value at the back.
  void push_back(int value) {
    Node *n = new Node{value, nullptr};
    if (tail_ == nullptr) {
      head_ = n;
    } else {
      tail_->next = n;
    }
    tail_ = n;
    size_++;
  }
  std::size_t size() const { return size_; }

 private:
  Node *head_ = nullptr;
  Node *tail_ = nullptr;
  std::size_t size_ = 0;
};
