(define-struct item (name price qty))

;; (line-total i) produces what item i costs, with 10% off lines of 5000 cents or more.
;; line-total: Item -> Num
(define (line-total i)
  (cond [(>= (* (item-price i) (item-qty i)) 5000) (* 9/10 (item-price i) (item-qty i))]
        [else (* (item-price i) (item-qty i))]))

;; cart-total: Cart -> Num
(define (cart-total cart)
  (cond [(empty? cart) 0]
        [else (+ (line-total (first cart)) (cart-total (rest cart)))]))

(check-expect (cart-total (cons (make-item "pen" 150 2) empty)) 300)
