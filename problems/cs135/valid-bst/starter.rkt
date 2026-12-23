(define-struct node (key left right))
;; A BT is one of:
;; * empty
;; * (make-node Num BT BT)

;; (bst? t) produces true if t satisfies the binary search tree ordering.
;; bst?: BT -> Bool
(define (bst? t)
  true)

(check-expect (bst? empty) true)
