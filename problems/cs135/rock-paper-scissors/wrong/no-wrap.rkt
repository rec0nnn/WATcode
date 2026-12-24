;; Treats the wheel as a straight line, so 'blue never beats 'red or 'orange.
(define (position c)
  (cond [(symbol=? c 'red) 0]
        [(symbol=? c 'orange) 1]
        [(symbol=? c 'yellow) 2]
        [(symbol=? c 'green) 3]
        [else 4]))

(define (round-winner a b)
  (cond [(symbol=? a b) 'tie]
        [(and (> (position b) (position a)) (<= (- (position b) (position a)) 2)) 'first]
        [else 'second]))
