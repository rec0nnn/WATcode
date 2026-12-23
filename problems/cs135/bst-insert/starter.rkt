(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)
;; Every key in left is smaller than key, and every key in right is larger.

;; (insert k t) produces t with k added as a leaf, or t itself if k is already there.
;; insert: Num BST -> BST
(define (insert k t)
  t)

(check-expect (insert 5 empty) (make-node 5 empty empty))
