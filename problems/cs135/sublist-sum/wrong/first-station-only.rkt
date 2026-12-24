;; Only tries rides that get on at the first station.
(define (exact-ride? gaps d)
  (cond [(empty? gaps) false]
        [(= (first gaps) d) true]
        [(> (first gaps) d) false]
        [else (exact-ride? (rest gaps) (- d (first gaps)))]))
