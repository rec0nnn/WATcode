#pragma once
#include <iostream>
#include <memory>
#include <string>

// Anything you can order. Costs are in cents.
class Drink {
 public:
  virtual ~Drink() = default;
  virtual int cost() const = 0;
  virtual std::string describe() const = 0;
};

class Espresso : public Drink {
 public:
  int cost() const override { return 250; }
  std::string describe() const override { return "espresso"; }
};

class Tea : public Drink {
 public:
  int cost() const override { return 195; }
  std::string describe() const override { return "tea"; }
};

// A drink wrapped around another drink, which it owns.
class Decorator : public Drink {
 protected:
  explicit Decorator(std::unique_ptr<Drink> inner) : inner_{std::move(inner)} {}
  std::unique_ptr<Drink> inner_;
};

// You write these three.
class Milk : public Decorator {
 public:
  explicit Milk(std::unique_ptr<Drink> inner);
  int cost() const override;
  std::string describe() const override;
};

class Syrup : public Decorator {
 public:
  Syrup(std::unique_ptr<Drink> inner, std::string flavour);
  int cost() const override;
  std::string describe() const override;

 private:
  std::string flavour_;
};

class Large : public Decorator {
 public:
  explicit Large(std::unique_ptr<Drink> inner);
  int cost() const override;
  std::string describe() const override;
};

// Prints "description: cost" and a newline.
inline void show(const Drink &d) { std::cout << d.describe() << ": " << d.cost() << "\n"; }
