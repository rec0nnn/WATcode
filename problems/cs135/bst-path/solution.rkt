(define-struct node (key left right))
;; A BST is one of:
;; * empty
;; * (make-node Num BST BST)
;; Every key in left is smaller than key, and every key in right is larger.

;; path-to: Num BST -> (anyof (listof Sym) false)
(define (path-to k t)
  (cond [(empty? t) false]
        [(= k (node-key t)) empty]
        [(< k (node-key t)) (extend 'left (path-to k (node-left t)))]
        [else (extend 'right (path-to k (node-right t)))]))

;; (extend dir path) puts dir in front of path, unless the key wasn't found.
;; extend: Sym (anyof (listof Sym) false) -> (anyof (listof Sym) false)
(define (extend dir path)
  (local [(define found? (not (false? path)))]
    (cond [found? (cons dir path)]
          [else false])))

(check-expect (path-to 1 empty) false)
