(define-struct node (key left right))

;; count-in-range: Num Num BST -> Nat
(define (count-in-range lo hi t)
  (cond [(empty? t) 0]
        [(< (node-key t) lo) (count-in-range lo hi (node-right t))]
        [(> (node-key t) hi) (count-in-range lo hi (node-left t))]
        [else (+ 1
                 (count-in-range lo hi (node-left t))
                 (count-in-range lo hi (node-right t)))]))

(check-expect (count-in-range 0 10 empty) 0)
(check-expect (count-in-range 3 7 (make-node 5 (make-node 2 empty empty)
                                             (make-node 8 empty empty)))
              1)
