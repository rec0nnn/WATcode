;; Prunes each sub-region first and then judges it by what is left, so a region can be
;; dropped because its own small sub-regions were.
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
        [else (local [(define pruned (drop-small (first lor) limit))]
                (cond [(< (total pruned) limit) (keep-big (rest lor) limit)]
                      [else (cons pruned (keep-big (rest lor) limit))]))]))
