;; Drops the small direct sub-regions but never looks inside the ones it keeps.
(define-struct region (name pop subs))

(define (total r)
  (+ (region-pop r) (totals (region-subs r))))

(define (totals lor)
  (cond [(empty? lor) 0]
        [else (+ (total (first lor)) (totals (rest lor)))]))

(define (drop-small r limit)
  (make-region (region-name r) (region-pop r) (keep-big (region-subs r) limit)))

(define (keep-big lor limit)
  (cond [(empty? lor) empty]
        [(< (total (first lor)) limit) (keep-big (rest lor) limit)]
        [else (cons (first lor) (keep-big (rest lor) limit))]))
