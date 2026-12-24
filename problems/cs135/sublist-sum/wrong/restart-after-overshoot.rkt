;; Keeps a running total and, when it overshoots, starts again after the gap that overshot,
;; missing rides that start inside the stretch it threw away.
(define (scan gaps d total)
  (cond [(and (> total 0) (= total d)) true]
        [(empty? gaps) false]
        [(> (+ total (first gaps)) d) (scan (rest gaps) d 0)]
        [else (scan (rest gaps) d (+ total (first gaps)))]))

(define (exact-ride? gaps d)
  (scan gaps d 0))
