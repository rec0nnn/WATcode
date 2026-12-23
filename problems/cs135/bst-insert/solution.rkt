(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)
;; Every key in left is smaller than key, and every key in right is larger.

;; insert: Num BST -> BST
(define (insert k t)
  (cond [(empty? t) (make-node k empty empty)]
        [(< k (node-key t))
         (make-node (node-key t) (insert k (node-left t)) (node-right t))]
        [(> k (node-key t))
         (make-node (node-key t) (node-left t) (insert k (node-right t)))]
        [else t]))

(check-expect (insert 5 empty) (make-node 5 empty empty))
