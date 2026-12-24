;; Judges each sub-region by its own pop instead of its total population.
(define-struct region (name pop subs))

(define (drop-small r limit)
  (make-region (region-name r) (region-pop r) (keep-big (region-subs r) limit)))

(define (keep-big lor limit)
  (cond [(empty? lor) empty]
        [(< (region-pop (first lor)) limit) (keep-big (rest lor) limit)]
        [else (cons (drop-small (first lor) limit) (keep-big (rest lor) limit))]))
