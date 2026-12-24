;; Tries every subset of the gaps, so it allows rides that skip gaps.
(define (exact-ride? gaps d)
  (cond [(= d 0) true]
        [(empty? gaps) false]
        [(> (first gaps) d) (exact-ride? (rest gaps) d)]
        [else (or (exact-ride? (rest gaps) (- d (first gaps)))
                  (exact-ride? (rest gaps) d))]))
