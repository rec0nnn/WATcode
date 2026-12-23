;; (gain-from low best alts) produces the best gain, given the lowest altitude low before
;; alts and the best gain best found before them.
;; gain-from: Num Num (listof Num) -> Num
(define (gain-from low best alts)
  (cond [(empty? alts) best]
        [else (gain-from (min low (first alts))
                         (max best (- (first alts) low))
                         (rest alts))]))

;; best-gain: (listof Num) -> Num
(define (best-gain alts)
  (cond [(empty? alts) 0]
        [else (gain-from (first alts) 0 (rest alts))]))

(check-expect (best-gain (list 9 4 6 2 5 3)) 3)
(check-expect (best-gain (list 5 4 3)) 0)
