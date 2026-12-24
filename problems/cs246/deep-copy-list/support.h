#pragma once
#include <cstddef>
#include <iostream>

// A singly linked list of ints that owns its nodes (each allocated with new).
class IntList {
 public:
  IntList() = default;
  ~IntList() { clear(); }
  IntList(const IntList &other);             // you write this
  IntList &operator=(const IntList &other);  // and this

  // Adds value at the back.
  void push_back(int value) {
    Node *n = new Node{value, nullptr};
    if (head_ == nullptr) {
      head_ = n;
    } else {
      Node *last = head_;
      while (last->next != nullptr) last = last->next;
      last->next = n;
    }
    size_++;
  }
  // Sets the i-th value (counting from 0). i is always in range.
  void set(std::size_t i, int value) {
    Node *n = head_;
    for (std::size_t k = 0; k < i; k++) n = n->next;
    n->value = value;
  }
  std::size_t size() const { return size_; }
  // Deletes every node, leaving the list empty.
  void clear() {
    while (head_ != nullptr) {
      Node *next = head_->next;
      delete head_;
      head_ = next;
    }
    size_ = 0;
  }
  // Prints "[a b c]" and a newline.
  void print() const {
    std::cout << "[";
    for (Node *n = head_; n != nullptr; n = n->next) std::cout << (n == head_ ? "" : " ") << n->value;
    std::cout << "]\n";
  }

 private:
  struct Node {
    int value;
    Node *next;
  };
  Node *head_ = nullptr;
  std::size_t size_ = 0;
};
