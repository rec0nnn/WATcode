(define-struct node (key left right))
;; A BT (binary tree) is one of:
;; * empty
;; * (make-node Num BT BT)

;; height: BT -> Nat
(define (height t)
  (cond [(empty? t) 0]
        [else (+ 1 (max (height (node-left t)) (height (node-right t))))]))

(check-expect (height (make-node 1 empty empty)) 1)
