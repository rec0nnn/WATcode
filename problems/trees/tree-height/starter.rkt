(define-struct node (key left right))
;; A BT (binary tree) is one of:
;; * empty
;; * (make-node Num BT BT)

;; (height t) produces the number of nodes on the longest root-to-empty path of t.
;; height: BT -> Nat
(define (height t)
  0)

(check-expect (height empty) 0)
