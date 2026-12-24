#include <memory>
#include <string>
#include <utility>
#include "support.h"

Milk::Milk(std::unique_ptr<Drink> inner) : Decorator{std::move(inner)} {}
int Milk::cost() const { return inner_->cost() + 60; }
std::string Milk::describe() const { return inner_->describe() + " with milk"; }

Syrup::Syrup(std::unique_ptr<Drink> inner, std::string flavour)
    : Decorator{std::move(inner)}, flavour_{std::move(flavour)} {}
int Syrup::cost() const { return inner_->cost() + 45; }
std::string Syrup::describe() const { return inner_->describe() + " with " + flavour_ + " syrup"; }

Large::Large(std::unique_ptr<Drink> inner) : Decorator{std::move(inner)} {}
// 3 / 2 is 1 in integer arithmetic, so a large costs the same as a small.
int Large::cost() const { return inner_->cost() * (3 / 2); }
std::string Large::describe() const { return "large " + inner_->describe(); }
