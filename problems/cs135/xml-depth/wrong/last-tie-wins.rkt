;; Replaces the best so far on a tie too, so the rightmost of the deepest tags wins.
(define-struct tag (name kids))

(define (nested? t above)
  (or (member? (tag-name t) above)
      (any-nested? (tag-kids t) (cons (tag-name t) above))))

(define (any-nested? lot above)
  (cond [(empty? lot) false]
        [else (or (nested? (first lot) above) (any-nested? (rest lot) above))]))

(define (deepest t d)
  (best-of (tag-kids t) (+ d 1) (list (tag-name t) d)))

(define (best-of lot d best)
  (cond [(empty? lot) best]
        [else (best-of (rest lot) d (deeper (deepest (first lot) d) best))]))

(define (deeper new old)
  (cond [(>= (second new) (second old)) new]
        [else old]))

(define (deepest-tag t)
  (cond [(nested? t empty) false]
        [else (first (deepest t 1))]))
