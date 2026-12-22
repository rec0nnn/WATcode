(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)
;; Every key in left is smaller than key, and every key in right is larger.

;; (path-to k t) produces the left/right directions from t's root to k, or false.
;; path-to: Num BST -> (anyof (listof Sym) false)
(define (path-to k t)
  false)

(check-expect (path-to 1 empty) false)
