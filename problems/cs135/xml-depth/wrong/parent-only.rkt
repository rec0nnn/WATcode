;; Only compares each tag with its direct parent, so it misses a tag nested deeper inside
;; another of the same name.
(define-struct tag (name kids))

(define (nested? t parent)
  (or (symbol=? (tag-name t) parent)
      (any-nested? (tag-kids t) (tag-name t))))

(define (any-nested? lot parent)
  (cond [(empty? lot) false]
        [else (or (nested? (first lot) parent) (any-nested? (rest lot) parent))]))

(define (deepest t d)
  (best-of (tag-kids t) (+ d 1) (list (tag-name t) d)))

(define (best-of lot d best)
  (cond [(empty? lot) best]
        [else (best-of (rest lot) d (deeper (deepest (first lot) d) best))]))

(define (deeper new old)
  (cond [(> (second new) (second old)) new]
        [else old]))

(define (deepest-tag t)
  (cond [(any-nested? (tag-kids t) (tag-name t)) false]
        [else (first (deepest t 1))]))
