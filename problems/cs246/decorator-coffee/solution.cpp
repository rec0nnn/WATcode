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
// Multiply first: 3 / 2 on its own is 1 in integer arithmetic.
int Large::cost() const { return inner_->cost() * 3 / 2; }
std::string Large::describe() const { return "large " + inner_->describe(); }
