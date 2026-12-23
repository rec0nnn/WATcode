(define-struct item (name price qty))
;; An Item is a (make-item Str Nat Nat)

;; (cart-total cart) produces the total of cart in cents, with bulk discounts.
;; cart-total: Cart -> Num
(define (cart-total cart)
  0)

(check-expect (cart-total empty) 0)
