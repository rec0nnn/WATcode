(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)

;; (count-in-range lo hi t) produces how many keys k in t have lo <= k <= hi.
;; count-in-range: Num Num BST -> Nat
(define (count-in-range lo hi t)
  0)

(check-expect (count-in-range 0 10 empty) 0)
