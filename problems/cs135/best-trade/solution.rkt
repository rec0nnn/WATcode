;; (gain-from low best prices) produces the best gain, given the lowest price low before
;; prices and the best gain best found before them.
;; gain-from: Num Num (listof Num) -> Num
(define (gain-from low best prices)
  (cond [(empty? prices) best]
        [else (gain-from (min low (first prices))
                         (max best (- (first prices) low))
                         (rest prices))]))

;; best-gain: (listof Num) -> Num
(define (best-gain prices)
  (cond [(empty? prices) 0]
        [else (gain-from (first prices) 0 (rest prices))]))

(check-expect (best-gain (list 9 4 6 2 5 3)) 3)
(check-expect (best-gain (list 5 4 3)) 0)
